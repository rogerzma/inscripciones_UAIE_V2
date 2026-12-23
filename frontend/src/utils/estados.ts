import type { EstadoInscripcion, TipoEtiqueta } from "../types";

export const ETIQUETAS_ESTADO: Record<EstadoInscripcion, { texto: string; tipo: TipoEtiqueta }> = {
  seleccion: { texto: "Sin confirmar", tipo: "neutral" },
  pago: { texto: "Pendiente de pago", tipo: "warning" },
  revision: { texto: "En revisión", tipo: "info" },
  validada: { texto: "Inscrito", tipo: "success" },
  rechazada: { texto: "Rechazada", tipo: "danger" },
};
