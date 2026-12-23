// La información actual es mientras se construye el backend
import {
  alumnoDemo, alumnosTutorDemo, comprobanteHabilitadoDemo, ofertaDemo, PERIODO_ACTUAL, tutorDemo,
} from "../data/mockData";
import type {
  AccesoRecordado, Alumno, AlumnoTutorConComprobante, DatosLogin, Dictamen, Inscripcion, Materia, Periodo, Sesion,
  Tutor,
} from "../types";

export const USE_MOCK: boolean = true;
const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

const CLAVE_SESION = "uaie:sesion";
const CLAVE_INSCRIPCION = "uaie:inscripcion";
const CLAVE_RECORDAR = "uaie:recordar";

export const INSCRIPCION_INICIAL: Inscripcion = {
  periodoId: PERIODO_ACTUAL.id,
  estado: "seleccion",
  grupos: [],
  comprobante: null,
  motivoRechazo: "",
};

/* ---------------- Helpers ---------------- */

const esperar = (ms = 350) => new Promise<void>((r) => setTimeout(r, ms));

function leer<T>(storage: Storage, clave: string, porDefecto: T): T {
  try {
    const valor = storage.getItem(clave);
    return valor ? (JSON.parse(valor) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(storage: Storage, clave: string, valor: unknown): void {
  try {
    storage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento no disponible: se ignora en modo demo */
  }
}

function borrar(storage: Storage, clave: string): void {
  try {
    storage.removeItem(clave);
  } catch {
    /* almacenamiento no disponible */
  }
}

/** T es la forma esperada de la respuesta; no se valida en tiempo de ejecución */
async function http<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const sesion = leer<Sesion | null>(sessionStorage, CLAVE_SESION, null);
  // Headers acepta cualquier forma de HeadersInit; lo que envíe quien llama tiene prioridad
  const headers = new Headers(opciones.headers);
  if (!(opciones.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (sesion?.token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${sesion.token}`);

  const res = await fetch(`${API_URL}${ruta}`, { ...opciones, headers });
  const datos: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new Error(mensajeDelServidor(datos) ?? "Ocurrió un error. Intenta de nuevo.");
  return datos as T;
}

/** El backend responde los errores como { mensaje: "..." } */
function mensajeDelServidor(datos: unknown): string | undefined {
  if (typeof datos === "object" && datos !== null && "mensaje" in datos && typeof datos.mensaje === "string") {
    return datos.mensaje;
  }
  return undefined;
}

/* ---------------- API ---------------- */

export const api = {
  async iniciarSesion(datos: DatosLogin): Promise<Sesion> {
    if (USE_MOCK) {
      await esperar();
      // El backend decide el rol real del personal (tutor, coordinador, ...). En demo: tutor.
      const rol = datos.rol === "personal" ? "tutor" : datos.rol;
      const sesion: Sesion = { rol, matricula: datos.matricula, carreraId: datos.carrera, token: "demo" };
      escribir(sessionStorage, CLAVE_SESION, sesion);
      return sesion;
    }
    const sesion = await http<Sesion>("/auth/login", { method: "POST", body: JSON.stringify(datos) });
    escribir(sessionStorage, CLAVE_SESION, sesion);
    return sesion;
  },

  obtenerSesion(): Sesion | null {
    return leer<Sesion | null>(sessionStorage, CLAVE_SESION, null);
  },

  cerrarSesion(): void {
    borrar(sessionStorage, CLAVE_SESION);
  },

  /** "Recordarme": guarda rol, carrera y matrícula en este equipo (null = olvidarlos) */
  recordarAcceso(datos: AccesoRecordado | null): void {
    if (datos) escribir(localStorage, CLAVE_RECORDAR, datos);
    else borrar(localStorage, CLAVE_RECORDAR);
  },

  obtenerAccesoRecordado(): AccesoRecordado | null {
    return leer<AccesoRecordado | null>(localStorage, CLAVE_RECORDAR, null);
  },

  async obtenerAlumno(): Promise<Alumno> {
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
    return http<Alumno>("/alumnos/me");
  },

  async obtenerPeriodo(): Promise<Periodo> {
    if (USE_MOCK) return PERIODO_ACTUAL;
    return http<Periodo>("/periodos/actual");
  },

  async obtenerOferta(): Promise<Materia[]> {
    if (USE_MOCK) {
      await esperar();
      return ofertaDemo;
    }
    return http<Materia[]>("/alumnos/me/oferta");
  },

  async obtenerInscripcion(): Promise<Inscripcion> {
    if (USE_MOCK) {
      await esperar(150);
      return leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    }
    return http<Inscripcion>("/alumnos/me/inscripcion");
  },

  /** Guarda la selección de grupos y pasa el estado a "pago" */
  async guardarSeleccion(gruposIds: string[]): Promise<Inscripcion> {
    if (USE_MOCK) {
      await esperar();
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva: Inscripcion = { ...actual, grupos: gruposIds, estado: "pago" };
      escribir(localStorage, CLAVE_INSCRIPCION, nueva);
      return nueva;
    }
    return http<Inscripcion>("/alumnos/me/inscripcion/seleccion", {
      method: "PUT",
      body: JSON.stringify({ grupos: gruposIds }),
    });
  },

  /** Regresa a la selección (solo permitido antes de enviar el comprobante) */
  async editarSeleccion(): Promise<Inscripcion> {
    if (USE_MOCK) {
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva: Inscripcion = { ...actual, estado: "seleccion" };
      escribir(localStorage, CLAVE_INSCRIPCION, nueva);
      return nueva;
    }
    return http<Inscripcion>("/alumnos/me/inscripcion/editar", { method: "POST" });
  },

  /** Sube el comprobante (PDF/JPG/PNG) y pasa el estado a "revision" */
  async subirComprobante(archivo: File): Promise<Inscripcion> {
    if (USE_MOCK) {
      await esperar(700);
      const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
      const nueva: Inscripcion = {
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
    return http<Inscripcion>("/alumnos/me/inscripcion/comprobante", { method: "POST", body: form });
  },

  /* ---------------- Tutor ---------------- */

  async obtenerTutor(): Promise<Tutor> {
    if (USE_MOCK) {
      await esperar(150);
      const sesion = this.obtenerSesion();
      return { ...tutorDemo, matricula: sesion?.matricula || tutorDemo.matricula };
    }
    return http<Tutor>("/tutores/me");
  },

  /**
   * Alumnos asignados al tutor, ya con su estatus de horario y de comprobante.
   * Una sola petición: el backend une alumno + estatus + configuración de la carrera.
   */
  async obtenerAlumnosTutor(): Promise<AlumnoTutorConComprobante[]> {
    if (USE_MOCK) {
      await esperar();
      return alumnosTutorDemo.map((a) => ({
        ...a,
        comprobanteHabilitado: comprobanteHabilitadoDemo[a.carreraId] ?? true,
      }));
    }
    return http<AlumnoTutorConComprobante[]>("/tutores/me/alumnos");
  },

  /* ----- Solo para demo: simula la respuesta de control escolar ----- */
  simularDictamen(estado: Dictamen, motivo = ""): Inscripcion {
    const actual = leer(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    const nueva: Inscripcion = { ...actual, estado, motivoRechazo: motivo };
    escribir(localStorage, CLAVE_INSCRIPCION, nueva);
    return nueva;
  },

  reiniciarDemo(): Inscripcion {
    escribir(localStorage, CLAVE_INSCRIPCION, INSCRIPCION_INICIAL);
    return INSCRIPCION_INICIAL;
  },
};
