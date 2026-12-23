/*
  DATOS DE EJEMPLO
  Mientras no exista el backend, el portal usa estos datos.
  Cuando conectes la API, este archivo deja de usarse (ver services/api.ts).

  Días: 0 = Lunes, 1 = Martes, 2 = Miércoles, 3 = Jueves, 4 = Viernes
  Horas en formato 24 h "HH:MM"
*/

import type { Alumno, AlumnoTutor, Materia, Periodo, Tutor } from "../types";

export const PERIODO_ACTUAL: Periodo = {
  id: "2026-2",
  nombre: "Agosto – Diciembre 2026",
};

// Máximo de créditos que un alumno puede inscribir en el periodo
export const LIMITE_CREDITOS = 48;

export const alumnoDemo: Alumno = {
  nombre: "Ana",
  apellidos: "López Martínez",
  matricula: "202600123",
  carreraId: "ISftw",
  semestre: 5,
  grupo: "A",
  correo: "ana.lopez@ejemplo.edu.mx",
};

// Oferta académica del semestre: cada materia tiene uno o más grupos
export const ofertaDemo: Materia[] = [
  {
    clave: "IS501",
    nombre: "Arquitectura de Software",
    creditos: 8,
    grupos: [
      { id: "IS501-A", grupo: "A", docente: "Laura Méndez", cupo: 6, aula: "A-12",
        sesiones: [{ dia: 0, inicio: "09:00", fin: "11:00" }, { dia: 2, inicio: "09:00", fin: "11:00" }] },
      { id: "IS501-B", grupo: "B", docente: "Jorge Salas", cupo: 12, aula: "B-04",
        sesiones: [{ dia: 1, inicio: "15:00", fin: "17:00" }, { dia: 3, inicio: "15:00", fin: "17:00" }] },
    ],
  },
  {
    clave: "IS502",
    nombre: "Bases de Datos II",
    creditos: 8,
    grupos: [
      { id: "IS502-A", grupo: "A", docente: "Carlos Rivera", cupo: 4, aula: "Lab. 2",
        sesiones: [{ dia: 1, inicio: "09:00", fin: "11:00" }, { dia: 3, inicio: "09:00", fin: "11:00" }] },
      { id: "IS502-B", grupo: "B", docente: "Patricia Gómez", cupo: 10, aula: "Lab. 3",
        sesiones: [{ dia: 0, inicio: "09:00", fin: "11:00" }, { dia: 2, inicio: "09:00", fin: "11:00" }] },
    ],
  },
  {
    clave: "IS503",
    nombre: "Ingeniería de Requisitos",
    creditos: 6,
    grupos: [
      { id: "IS503-A", grupo: "A", docente: "Sofía Torres", cupo: 8, aula: "A-08",
        sesiones: [{ dia: 0, inicio: "11:00", fin: "12:30" }, { dia: 2, inicio: "11:00", fin: "12:30" }] },
      { id: "IS503-B", grupo: "B", docente: "Raúl Núñez", cupo: 15, aula: "A-09",
        sesiones: [{ dia: 1, inicio: "10:00", fin: "11:30" }, { dia: 3, inicio: "10:00", fin: "11:30" }] },
    ],
  },
  {
    clave: "IS504",
    nombre: "Desarrollo Web",
    creditos: 8,
    grupos: [
      { id: "IS504-A", grupo: "A", docente: "Miguel Herrera", cupo: 3, aula: "Lab. 1",
        sesiones: [{ dia: 1, inicio: "11:00", fin: "13:00" }, { dia: 3, inicio: "11:00", fin: "13:00" }] },
      { id: "IS504-B", grupo: "B", docente: "Diana Cruz", cupo: 0, aula: "Lab. 1",
        sesiones: [{ dia: 4, inicio: "12:00", fin: "15:00" }] },
    ],
  },
  {
    clave: "IS505",
    nombre: "Probabilidad y Estadística",
    creditos: 6,
    grupos: [
      { id: "IS505-A", grupo: "A", docente: "Elena Ramos", cupo: 9, aula: "C-02",
        sesiones: [{ dia: 4, inicio: "08:00", fin: "11:00" }] },
      { id: "IS505-B", grupo: "B", docente: "Elena Ramos", cupo: 14, aula: "C-02",
        sesiones: [{ dia: 0, inicio: "13:00", fin: "14:30" }, { dia: 2, inicio: "13:00", fin: "14:30" }] },
    ],
  },
  {
    clave: "IS506",
    nombre: "Optativa: Computación en la Nube",
    creditos: 6,
    grupos: [
      { id: "IS506-A", grupo: "A", docente: "Hugo Pérez", cupo: 7, aula: "Lab. 4",
        sesiones: [{ dia: 4, inicio: "10:00", fin: "12:00" }] },
    ],
  },
];

/* ---------------- Tutor ---------------- */

export const tutorDemo: Tutor = {
  nombre: "Laura",
  apellidos: "Méndez Ortiz",
  matricula: "T0042",
};

// Alumnos asignados al tutor. Sin horario enviado ("En espera") todavía no hay comprobante.
export const alumnosTutorDemo: AlumnoTutor[] = [
  { matricula: "202600123", nombre: "Ana López Martínez", carreraId: "ISftw", estatusHorario: "Revisado", estatusComprobante: "Aceptado" },
  { matricula: "202600145", nombre: "José Ángel Ruiz Pérez", carreraId: "ISftw", estatusHorario: "Falta de revisar", estatusComprobante: "Pendiente" },
  { matricula: "202600167", nombre: "María Fernanda Núñez Castro", carreraId: "ISftw", estatusHorario: "Falta de revisar", estatusComprobante: null },
  { matricula: "202600178", nombre: "Luis Ramírez Ortega", carreraId: "ISftw", estatusHorario: "En espera", estatusComprobante: null },
  { matricula: "202600189", nombre: "Sofía Hernández Díaz", carreraId: "ISftw", estatusHorario: "Revisado", estatusComprobante: "Rechazado" },
  { matricula: "202600201", nombre: "Diego Torres Salinas", carreraId: "ISftw", estatusHorario: "En espera", estatusComprobante: null },
  { matricula: "202500310", nombre: "Valeria Gómez Ibarra", carreraId: "ISftwS", estatusHorario: "Revisado", estatusComprobante: null },
  { matricula: "202500322", nombre: "Andrés Castillo Méndez", carreraId: "ISftwS", estatusHorario: "Falta de revisar", estatusComprobante: null },
];

// Configuración por carrera: en cuáles revisa el tutor el comprobante. Las que no aparecen lo tienen habilitado.
export const comprobanteHabilitadoDemo: Record<string, boolean> = {
  ISftwS: false,
};
