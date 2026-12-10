// Input con etiqueta y mensaje de error. Se reutiliza en todos los formularios.
import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  error?: string; // mensaje de error de React Hook Form (si hay)
}

export function CampoTexto({ etiqueta, error, ...propsDelInput }: Props) {
  return (
    <label className="flex flex-col gap-1 text-sm text-slate-700">
      {etiqueta}
      <input
        {...propsDelInput}
        className={`w-full rounded border px-3 py-2 ${error ? "border-red-500" : "border-slate-300"}`}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
