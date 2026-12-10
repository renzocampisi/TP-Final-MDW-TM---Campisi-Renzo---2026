// Funciones chicas para mostrar datos lindos en pantalla.

// "2026-03-15T00:00:00.000Z" -> "15/03/2026". timeZone UTC evita que se corra un dia por la zona horaria.
export function formatearFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString("es-AR", { timeZone: "UTC" });
}

// 85000 -> "$ 85.000"
export function formatearPrecio(valor: number): string {
  return valor.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
}

// "2026-03-15T00:00:00.000Z" -> "2026-03-15" (el formato que necesita un <input type="date">)
export function fechaParaInput(fechaIso: string): string {
  return fechaIso.slice(0, 10);
}
