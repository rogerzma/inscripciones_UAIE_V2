/** Genera y descarga un archivo CSV a partir de filas de valores */
export function descargarCSV(nombreArchivo: string, filas: (string | number)[][]): void {
  const csv = filas.map((fila) => fila.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  // BOM para que Excel respete los acentos
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
}
