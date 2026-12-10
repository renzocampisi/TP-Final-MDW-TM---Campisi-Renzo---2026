// Ventana modal de confirmacion. Se muestra antes de cualquier eliminacion.
// Si "abierto" es false no se dibuja nada.
interface Props {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  procesando?: boolean; // true mientras se espera la respuesta del backend
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmModal({ abierto, titulo, mensaje, textoConfirmar, procesando, onConfirmar, onCancelar }: Props) {
  if (!abierto) return null;

  return (
    // Fondo oscuro que tapa toda la pantalla
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">{titulo}</h3>
        <p className="mt-2 text-sm text-slate-600">{mensaje}</p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            disabled={procesando}
            className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={procesando}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {procesando ? "Procesando..." : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
