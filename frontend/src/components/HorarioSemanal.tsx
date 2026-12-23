import type { CSSProperties } from "react";
import { DIAS, aMinutos } from "../utils/horarios";
import type { Seleccion } from "../types";

/*
  Vista de horario semanal (Lun–Vie).
  Recibe la selección [{ materia, grupo }] y pinta cada sesión como un bloque.
  Cada fila del grid = 30 minutos.
*/
const COLORES = ["#1f4e8c", "#8a5a14", "#0f6b5c", "#6b3fa0", "#a1373a", "#2f6f9f", "#5b6b1f"];

export default function HorarioSemanal({ seleccion }: { seleccion: Seleccion[] }) {
  const sesiones = seleccion.flatMap(({ materia, grupo }, i) =>
    grupo.sesiones.map((s) => ({ ...s, materia, color: COLORES[i % COLORES.length] }))
  );

  // Rango visible: de la primera a la última hora (mínimo 7:00–14:00)
  const inicio = Math.min(7 * 60, ...sesiones.map((s) => Math.floor(aMinutos(s.inicio) / 60) * 60));
  const fin = Math.max(14 * 60, ...sesiones.map((s) => Math.ceil(aMinutos(s.fin) / 60) * 60));
  const filas = (fin - inicio) / 30;
  const horas = Array.from({ length: (fin - inicio) / 60 }, (_, i) => inicio / 60 + i);

  return (
    <div className="horario" role="img" aria-label="Horario semanal de las materias seleccionadas">
      <div className="horario__grid" style={{ gridTemplateRows: `32px repeat(${filas}, 18px)` }}>
        <span className="horario__corner" />
        {DIAS.map((d, i) => (
          <span key={d} className="horario__dia" style={{ gridColumn: i + 2 }}>
            {d}
          </span>
        ))}

        {horas.map((h, i) => (
          <span key={h} className="horario__hora" style={{ gridRow: `${i * 2 + 2} / span 2` }}>
            {String(h).padStart(2, "0")}:00
          </span>
        ))}

        {horas.map((h, i) =>
          DIAS.map((d, j) => (
            <span
              key={`${h}-${d}`}
              className="horario__celda"
              style={{ gridRow: `${i * 2 + 2} / span 2`, gridColumn: j + 2 }}
            />
          ))
        )}

        {sesiones.map((s, i) => {
          const desde = (aMinutos(s.inicio) - inicio) / 30 + 2;
          const hasta = (aMinutos(s.fin) - inicio) / 30 + 2;
          return (
            <span
              key={i}
              className="horario__bloque"
              style={{ gridColumn: s.dia + 2, gridRow: `${desde} / ${hasta}`, "--c": s.color } as CSSProperties}
              title={`${s.materia.nombre} · ${s.inicio}–${s.fin}`}
            >
              <strong>{s.materia.clave}</strong>
              <span>
                {s.inicio}–{s.fin}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
