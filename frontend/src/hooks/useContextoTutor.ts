import { useOutletContext } from "react-router-dom";
import type { Tutor } from "../types";

/** Lo que TutorLayout comparte con las páginas del tutor */
export interface ContextoTutor {
  tutor: Tutor | null;
}

/** Hook tipado para leer el contexto del portal del tutor desde una página */
export function useContextoTutor() {
  return useOutletContext<ContextoTutor>();
}
