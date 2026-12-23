import type { UsuarioPortal } from "../layouts/PortalShell";

/** Minúsculas y sin acentos, para comparar búsquedas: "Méndez" -> "mendez" */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Datos del usuario para el encabezado del portal: "Ana López Martínez" -> "Ana López", "AL" */
export function usuarioPortal(nombre: string, apellidos: string, rol: string): UsuarioPortal {
  const primerApellido = apellidos.split(" ")[0] ?? "";
  return {
    nombre: `${nombre} ${primerApellido}`.trim(),
    iniciales: `${nombre.charAt(0)}${apellidos.charAt(0)}`.toUpperCase(),
    rol,
  };
}
