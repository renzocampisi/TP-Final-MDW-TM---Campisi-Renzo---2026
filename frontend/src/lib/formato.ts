// "2026-03-15T00:00:00.000Z" -> "15/03/2026". timeZone UTC evita que se corra un dia por la zona horaria.
export function formatearFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString("es-AR", { timeZone: "UTC" });
}

export function formatearPrecio(valor: number): string {
  return valor.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
}

export function fechaParaInput(fechaIso: string): string {
  return fechaIso.slice(0, 10);
}
