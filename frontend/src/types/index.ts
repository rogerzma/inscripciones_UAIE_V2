/* =========================================================
   Tipos compartidos del frontend.
   Reflejan la forma de los datos que debe devolver el backend.
   ========================================================= */

/* ---------------- Sesión ---------------- */

/** Rol elegido en el formulario de inicio de sesión */
export type RolLogin = "alumno" | "personal";

/** Rol real que devuelve el backend (el personal puede ser tutor, coordinador, ...) */
export type RolSesion = "alumno" | "tutor" | "coordinador";

export interface DatosLogin {
  rol: RolLogin;
  carrera: string;
  matricula: string;
  password?: string;
}

/** Lo que se recuerda en el equipo al marcar "Recordarme" (nunca la contraseña) */
export type AccesoRecordado = Omit<DatosLogin, "password">;

export interface Sesion {
  rol: RolSesion;
  matricula: string;
  carreraId: string;
  token: string;
}

/* ---------------- Catálogos ---------------- */

export interface Carrera {
  id: string;
  nombre: string;
}

export interface Periodo {
  id: string;
  nombre: string;
}

/* ---------------- Alumno ---------------- */

export interface Alumno {
  nombre: string;
  apellidos: string;
  matricula: string;
  carreraId: string;
  semestre: number;
  grupo: string;
  correo: string;
}

/** Alumno con el nombre de su carrera ya resuelto, listo para mostrarse */
export interface AlumnoConCarrera extends Alumno {
  carrera: string;
}

/** 0 = Lunes ... 4 = Viernes */
export type DiaSemana = 0 | 1 | 2 | 3 | 4;

/** Una sesión de clase dentro de la semana. Horas en formato "HH:MM" (24 h) */
export interface SesionClase {
  dia: DiaSemana;
  inicio: string;
  fin: string;
}

export interface Grupo {
  id: string;
  grupo: string;
  docente: string;
  cupo: number;
  aula: string;
  sesiones: SesionClase[];
}

export interface Materia {
  clave: string;
  nombre: string;
  creditos: number;
  grupos: Grupo[];
}

/** Un grupo elegido junto con la materia a la que pertenece */
export interface Seleccion {
  materia: Materia;
  grupo: Grupo;
}

/** Choque de horario con una materia ya seleccionada */
export interface Traslape {
  materia: Materia;
  sesion: SesionClase;
}

export type EstadoInscripcion = "seleccion" | "pago" | "revision" | "validada" | "rechazada";

export interface Comprobante {
  nombre: string;
  tamano: number;
  tipo: string;
  enviadoEn: string; // ISO 8601
}

export interface Inscripcion {
  periodoId: string;
  estado: EstadoInscripcion;
  grupos: string[]; // ids de grupo, p. ej. ["IS501-A", "IS502-A"]
  comprobante: Comprobante | null;
  motivoRechazo: string;
}

/** Resultado de la revisión de control escolar */
export type Dictamen = Extract<EstadoInscripcion, "validada" | "rechazada">;

/* ---------------- Tutor ---------------- */

export interface Tutor {
  nombre: string;
  apellidos: string;
  matricula: string;
}

export type EstatusHorario = "En espera" | "Falta de revisar" | "Revisado";

export type EstatusComprobante = "Pendiente" | "Rechazado" | "Aceptado";

/** Alumno tal como lo ve el tutor en su lista */
export interface AlumnoTutor {
  matricula: string;
  nombre: string;
  carreraId: string;
  estatusHorario: EstatusHorario;
  estatusComprobante: EstatusComprobante | null; // null = sin comprobante
}

/** Lo que devuelve GET /tutores/me/alumnos (ya incluye la configuración de la carrera) */
export interface AlumnoTutorConComprobante extends AlumnoTutor {
  comprobanteHabilitado: boolean;
}

/* ---------------- UI ---------------- */

/** Variantes de color de las etiquetas .tag y .banner */
export type TipoEtiqueta = "neutral" | "info" | "success" | "warning" | "danger";
