// CRUD de obras en el panel admin: listado, alta, modificacion, baja logica y baja fisica.
import { useState } from "react";
import {
  obtenerMensajeError,
  useCrearObraMutation,
  useEliminarObraMutation,
  useGetObrasQuery,
  useModificarObraMutation,
} from "../../store/api";
import type { ObraPayload } from "../../schemas";
import type { Obra } from "../../types";
import { ObraForm } from "../../components/ObraForm";
import { ConfirmModal } from "../../components/ConfirmModal";
import { formatearFecha, formatearPrecio } from "../../lib/formato";

// Que eliminacion se esta por confirmar: "logica" (dar de baja) o "fisica" (borrar para siempre).
type Eliminacion = { obra: Obra; tipo: "logica" | "fisica" };

export function AdminObras() {
  // { todas: true }: el admin ve tambien las obras dadas de baja, para poder reactivarlas.
  const { data: obras = [], isLoading } = useGetObrasQuery({ todas: true });
  const [crearObra] = useCrearObraMutation();
  const [modificarObra] = useModificarObraMutation();
  const [eliminarObra, { isLoading: eliminando }] = useEliminarObraMutation();

  // Estado local de esta pantalla (no hace falta que sea global).
  const [editando, setEditando] = useState<Obra | null>(null);
  const [eliminacion, setEliminacion] = useState<Eliminacion | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  // unwrap(): si el backend responde error, lanza una excepcion que atrapa el formulario.
  const guardar = async (datos: ObraPayload) => {
    if (editando) {
      await modificarObra({ id: editando._id, datos }).unwrap();
      setAviso({ tipo: "ok", texto: "Obra modificada" });
      setEditando(null);
    } else {
      await crearObra(datos).unwrap();
      setAviso({ tipo: "ok", texto: "Obra creada" });
    }
  };

  const confirmarEliminacion = async () => {
    if (!eliminacion) return;
    try {
      const respuesta = await eliminarObra({ id: eliminacion.obra._id, fisica: eliminacion.tipo === "fisica" }).unwrap();
      setAviso({ tipo: "ok", texto: respuesta.mensaje });
      if (editando?._id === eliminacion.obra._id) setEditando(null);
    } catch (error) {
      setAviso({ tipo: "error", texto: obtenerMensajeError(error) });
    }
    setEliminacion(null); // cierra el modal
  };

  const reactivar = async (obra: Obra) => {
    try {
      await modificarObra({ id: obra._id, datos: { activa: true } }).unwrap();
      setAviso({ tipo: "ok", texto: "Obra reactivada" });
    } catch (error) {
      setAviso({ tipo: "error", texto: obtenerMensajeError(error) });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ObraForm obra={editando} onGuardar={guardar} onCancelar={() => setEditando(null)} />

      {aviso && (
        <p role="status" className={`rounded p-2 text-sm ${aviso.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {aviso.texto}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Direccion</th>
              <th className="px-4 py-2">Inicio</th>
              <th className="px-4 py-2">Presupuesto</th>
              <th className="px-4 py-2">Estado</th>
              <th className="px-4 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-3 text-slate-500">Cargando...</td>
              </tr>
            )}
            {obras.map((obra) => (
              <tr key={obra._id} className={obra.activa ? "" : "bg-slate-50 text-slate-400"}>
                <td className="px-4 py-2 font-medium">{obra.nombre}</td>
                <td className="px-4 py-2">{obra.direccion}</td>
                <td className="px-4 py-2">{formatearFecha(obra.fechaInicio)}</td>
                <td className="px-4 py-2">{formatearPrecio(obra.presupuesto)}</td>
                <td className="px-4 py-2">
                  {!obra.activa ? "Dada de baja" : obra.finalizada ? "Finalizada" : "En curso"}
                </td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditando(obra)} className="rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-100">
                      Editar
                    </button>
                    {obra.activa ? (
                      <button type="button" onClick={() => setEliminacion({ obra, tipo: "logica" })} className="rounded border border-amber-300 px-2 py-1 text-amber-700 hover:bg-amber-50">
                        Dar de baja
                      </button>
                    ) : (
                      <button type="button" onClick={() => reactivar(obra)} className="rounded border border-green-300 px-2 py-1 text-green-700 hover:bg-green-50">
                        Reactivar
                      </button>
                    )}
                    <button type="button" onClick={() => setEliminacion({ obra, tipo: "fisica" })} className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50">
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!isLoading && obras.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-3 text-slate-500">No hay obras cargadas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        abierto={eliminacion !== null}
        titulo={eliminacion?.tipo === "fisica" ? "Eliminar obra definitivamente" : "Dar de baja la obra"}
        mensaje={
          eliminacion?.tipo === "fisica"
            ? `"${eliminacion.obra.nombre}" se borrara de la base de datos y no se podra recuperar. Sus herramientas quedaran en el deposito.`
            : `"${eliminacion?.obra.nombre}" dejara de verse en la vista publica. Podes reactivarla despues.`
        }
        textoConfirmar={eliminacion?.tipo === "fisica" ? "Eliminar" : "Dar de baja"}
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setEliminacion(null)}
      />
    </div>
  );
}
