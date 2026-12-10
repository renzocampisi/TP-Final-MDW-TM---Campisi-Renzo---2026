// MongoDB responde con el codigo 11000 cuando se repite un campo "unique" (ej: el codigo de herramienta).
export function esErrorDeDuplicado(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
