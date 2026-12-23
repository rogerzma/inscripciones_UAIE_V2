import { useOutletContext } from "react-router-dom";
import type { usePortalAlumno } from "./usePortalAlumno";
import type { AlumnoConCarrera, Inscripcion, Periodo } from "../types";

/** Lo que AlumnoLayout comparte con las páginas del alumno: el portal con sus datos ya cargados */
export type ContextoAlumno = ReturnType<typeof usePortalAlumno> & {
  alumno: AlumnoConCarrera;
  periodo: Periodo;
  inscripcion: Inscripcion;
};

/** Hook tipado para leer el contexto del portal del alumno desde una página */
export function useContextoAlumno() {
  return useOutletContext<ContextoAlumno>();
}
