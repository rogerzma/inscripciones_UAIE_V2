// La información actual es mientras se construye el backend
import {
  alumnoDemo, alumnosTutorDemo, comprobanteHabilitadoDemo, ofertaDemo, PERIODO_ACTUAL, tutorDemo,
} from "../data/mockData";

export const USE_MOCK = true;
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

const CLAVE_SESION = "uaie:sesion";
const CLAVE_INSCRIPCION = "uaie:inscripcion";

export const INSCRIPCION_INICIAL = {
  periodoId: PERIODO_ACTUAL.id,
  estado: "seleccion", // seleccion | pago | revision | validada | rechazada
  grupos: [],          // ids de grupo confirmados, p. ej. ["IS501-A", "IS502-A"]
  comprobante: null,   // { nombre, tamano, tipo, enviadoEn }
  motivoRechazo: "",
};

/* ---------------- Helpers ---------------- */

const esperar = (ms = 350) => new Promise((r) => setTimeout(r, ms));

function leer(storage, clave, porDefecto) {
  try {
    const valor = storage.getItem(clave);
    return valor ? JSON.parse(valor) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(storage, clave, valor) {
  try {
    storage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento no disponible: se ignora en modo demo */
  }
}

async function http(ruta, opciones = {}) {
  const sesion = leer(sessionStorage, CLAVE_SESION, null);
  const esFormData = opciones.body instanceof FormData;
  const res = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      ...(esFormData ? {} : { "Content-Type": "application/json" }),
      ...(sesion?.token ? { Authorization: `Bearer ${sesion.token}` } : {}),
      ...opciones.headers,
    },
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.mensaje ?? "Ocurrió un error. Intenta de nuevo.");
  return datos;
}

/* ---------------- API ---------------- */

export const api = {
  /** datos = { rol, carrera, matricula, password? } */
  async iniciarSesion(datos) {
    if (USE_MOCK) {
      await esperar();
      // El backend decide el rol real del personal (tutor, coordinador, ...). En demo: tutor.
      const rol = datos.rol === "personal" ? "tutor" : datos.rol;
      const sesion = { rol, matricula: datos.matricula, carreraId: datos.carrera, token: "demo" };
      escribir(sessionStorage, CLAVE_SESION, sesion);
      return sesion;
    }
    const sesion = await http("/auth/login", { method: "POST", body: JSON.stringify(datos) });
    escribir(sessionStorage, CLAVE_SESION, sesion); // { rol, matricula, carreraId, token }
    return sesion;
  },

  obtenerSesion() {
    return leer(sessionStorage, CLAVE_SESION, null);
  },

  cerrarSesion() {
    try {
      sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      /* nada */
    }
  },

  async obtenerAlumno() {
    if (USE_MOCK) {
      await esperar();
      const sesion = this.obtenerSesion();
      // En demo usamos la matrícula y carrera con las que se inició sesión
      return {
        ...alumnoDemo,
        matricula: sesion?.matricula || alumnoDemo.matricula,
        carreraId: sesion?.carreraId || alumnoDemo.carreraId,
      };
    }
    return http("/alumnos/me");
  },

  async obtenerPeriodo() {
    if (USE_MOCK) return PERIODO_ACTUAL;
    return http("/periodos/actual");
  },

  async obtenerOferta() {
    if (USE_MOCK) {
      await esperar();
      return ofertaDemo;
    }
    return http("/alumnos/me/oferta");
  },

  async obtenerInscripcion() {
    if (USE_MOCK) {
      await esperar(150);
      return leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    }
    return http("/alumnos/me/inscripcion");
  },

  /** Guarda la selección de grupos y pasa el estado a "pago" */
  async guardarSeleccion(gruposIds) {
    if (USE_MOCK) {
      await esperar();
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva = { ...actual, grupos: gruposIds, estado: "pago" };
      escribir(localStorage, CLAVE_INSCRIPCION, nueva);
      return nueva;
    }
    return http("/alumnos/me/inscripcion/seleccion", {
      method: "PUT",
      body: JSON.stringify({ grupos: gruposIds }),
    });
  },

  /** Regresa a la selección (solo permitido antes de enviar el comprobante) */
  async editarSeleccion() {
    if (USE_MOCK) {
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva = { ...actual, estado: "seleccion" };
      escribir(localStorage, CLAVE_INSCRIPCION, nueva);
      return nueva;
    }
    return http("/alumnos/me/inscripcion/editar", { method: "POST" });
  },

  /** Sube el comprobante (PDF/JPG/PNG) y pasa el estado a "revision" */
  async subirComprobante(archivo) {
    if (USE_MOCK) {
      await esperar(700);
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva = {
        ...actual,
        estado: "revision",
        motivoRechazo: "",
        comprobante: {
          nombre: archivo.name,
          tamano: archivo.size,
          tipo: archivo.type,
          enviadoEn: new Date().toISOString(),
        },
      };
      escribir(localStorage, CLAVE_INSCRIPCION, nueva);
      return nueva;
    }
    const form = new FormData();
    form.append("comprobante", archivo);
    return http("/alumnos/me/inscripcion/comprobante", { method: "POST", body: form });
  },

  /* ---------------- Tutor ---------------- */

  async obtenerTutor() {
    if (USE_MOCK) {
      await esperar(150);
      const sesion = this.obtenerSesion();
      return { ...tutorDemo, matricula: sesion?.matricula || tutorDemo.matricula };
    }
    return http("/tutores/me");
  },

  /**
   * Alumnos asignados al tutor, ya con su estatus de horario y de comprobante.
   * Una sola petición: el backend une alumno + estatus + configuración de la carrera.
   * Respuesta: [{ matricula, nombre, carreraId, estatusHorario, estatusComprobante, comprobanteHabilitado }]
   */
  async obtenerAlumnosTutor() {
    if (USE_MOCK) {
      await esperar();
      return alumnosTutorDemo.map((a) => ({
        ...a,
        comprobanteHabilitado: comprobanteHabilitadoDemo[a.carreraId] ?? true,
      }));
    }
    return http("/tutores/me/alumnos");
  },

  /* ----- Solo para demo: simula la respuesta de control escolar ----- */
  simularDictamen(estado, motivo = "") {
    const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    const nueva = { ...actual, estado, motivoRechazo: motivo };
    escribir(localStorage, CLAVE_INSCRIPCION, nueva);
    return nueva;
  },

  reiniciarDemo() {
    escribir(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    return INSCRIPCION_INICIAL;
  },
};
