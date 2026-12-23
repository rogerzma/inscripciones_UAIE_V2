// Utilidades de horarios: conversión, detección de traslapes y formato

import type { DiaSemana, Grupo, Seleccion, SesionClase, Traslape } from "../types";

export const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie"];
export const DIAS_LARGOS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

/** "09:30" -> 570 (minutos desde las 00:00) */
export function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Dos sesiones se traslapan si son el mismo día y sus intervalos se cruzan.
 * Usamos "<" estricto: una clase que termina a las 11:00 NO choca
 * con otra que empieza a las 11:00.
 */
export function sesionesSeTraslapan(a: SesionClase, b: SesionClase): boolean {
  return (
    a.dia === b.dia &&
    aMinutos(a.inicio) < aMinutos(b.fin) &&
    aMinutos(b.inicio) < aMinutos(a.fin)
  );
}

/**
 * Busca con qué materias seleccionadas choca un grupo candidato.
 * @param grupo        grupo que el alumno quiere agregar
 * @param claveMateria materia a la que pertenece ese grupo (se ignora a sí misma)
 * @param seleccionadas lo que ya tiene el alumno
 * @returns lista de conflictos (vacía si no hay)
 */
export function buscarTraslapes(
  grupo: Grupo,
  claveMateria: string,
  seleccionadas: Seleccion[]
): Traslape[] {
  const conflictos: Traslape[] = [];
  for (const { materia, grupo: otro } of seleccionadas) {
    if (materia.clave === claveMateria) continue; // cambiar de grupo de la misma materia es válido
    for (const s1 of grupo.sesiones) {
      const choque = otro.sesiones.find((s2) => sesionesSeTraslapan(s1, s2));
      if (choque) {
        conflictos.push({ materia, sesion: choque });
        break;
      }
    }
  }
  return conflictos;
}

/** [{dia:0,...},{dia:2,...}] con la misma hora -> "Lun y Mié · 09:00–11:00" */
export function formatearHorario(sesiones: SesionClase[]): string {
  const porHora = new Map<string, DiaSemana[]>();
  for (const s of sesiones) {
    const clave = `${s.inicio}–${s.fin}`;
    const dias = porHora.get(clave);
    if (dias) dias.push(s.dia);
    else porHora.set(clave, [s.dia]);
  }
  return [...porHora.entries()]
    .map(([horas, dias]) => `${unirDias(dias.sort((a, b) => a - b))} · ${horas}`)
    .join(" / ");
}

function unirDias(dias: DiaSemana[]): string {
  const nombres = dias.map((d) => DIAS[d]);
  if (nombres.length <= 1) return nombres.join("");
  return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

export function formatearSesion(s: SesionClase): string {
  return `${DIAS[s.dia]} ${s.inicio}–${s.fin}`;
}
