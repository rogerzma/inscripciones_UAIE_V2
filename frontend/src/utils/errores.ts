/** Texto para mostrar al usuario a partir de lo que capturó un catch */
export function mensajeDeError(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error. Intenta de nuevo.";
}
