// CRUD de herramientas en el panel admin: listado, alta, modificacion, baja logica y baja fisica.
import { useState } from "react";
import {
  obtenerMensajeError,
  useCrearHerramientaMutation,
  useEliminarHerramientaMutation,
  useGetHerramientasQuery,
  useModificarHerramientaMutation,
} from "../../store/api";
import type { HerramientaPayload } from "../../schemas";
import type { Herramienta } from "../../types";
import { HerramientaForm } from "../../components/HerramientaForm";
import { ConfirmModal } from "../../components/ConfirmModal";
import { formatearPrecio } from "../../lib/formato";

type Eliminacion = { herramienta: Herramienta; tipo: "logica" | "fisica" };

export function AdminHerramientas() {
  const { data: herramientas = [], isLoading } = useGetHerramientasQuery({ todas: true });
  const [crearHerramienta] = useCrearHerramientaMutation();
  const [modificarHerramienta] = useModificarHerramientaMutation();
  const [eliminarHerramienta, { isLoading: eliminando }] = useEliminarHerramientaMutation();

  const [editando, setEditando] = useState<Herramienta | null>(null);
  const [eliminacion, setEliminacion] = useState<Eliminacion | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const guardar = async (datos: HerramientaPayload) => {
    if (editando) {
      await modificarHerramienta({ id: editando._id, datos }).unwrap();
      setAviso({ tipo: "ok", texto: "Herramienta modificada" });
      setEditando(null);
    } else {
      await crearHerramienta(datos).unwrap();
      setAviso({ tipo: "ok", texto: "Herramienta creada" });
    }
  };

  const confirmarEliminacion = async () => {
    if (!eliminacion) return;
    try {
      const respuesta = await eliminarHerramienta({
        id: eliminacion.herramienta._id,
        fisica: eliminacion.tipo === "fisica",
      }).unwrap();
      setAviso({ tipo: "ok", texto: respuesta.mensaje });
      if (editando?._id === eliminacion.herramienta._id) setEditando(null);
    } catch (error) {
      setAviso({ tipo: "error", texto: obtenerMensajeError(error) });
    }
    setEliminacion(null);
  };

  const reactivar = async (herramienta: Herramienta) => {
    try {
      await modificarHerramienta({ id: herramienta._id, datos: { activa: true } }).unwrap();
      setAviso({ tipo: "ok", texto: "Herramienta reactivada" });
    } catch (error) {
      setAviso({ tipo: "error", texto: obtenerMensajeError(error) });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <HerramientaForm herramienta={editando} onGuardar={guardar} onCancelar={() => setEditando(null)} />

      {aviso && (
        <p role="status" className={`rounded p-2 text-sm ${aviso.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {aviso.texto}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-4 py-2">Codigo</th>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Marca</th>
              <th className="px-4 py-2">Precio</th>
              <th className="px-4 py-2">Ubicacion</th>
              <th className="px-4 py-2">Estado</th>
              <th className="px-4 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading && (
              <tr>
                <td colSpan={7} className="px-4 py-3 text-slate-500">Cargando...</td>
              </tr>
            )}
            {herramientas.map((h) => (
              <tr key={h._id} className={h.activa ? "" : "bg-slate-50 text-slate-400"}>
                <td className="px-4 py-2 font-mono text-xs">{h.codigo}</td>
                <td className="px-4 py-2 font-medium">{h.nombre}</td>
                <td className="px-4 py-2">{h.marca}</td>
                <td className="px-4 py-2">{formatearPrecio(h.precio)}</td>
                <td className="px-4 py-2">{h.obra ? h.obra.nombre : "Deposito"}</td>
                <td className="px-4 py-2">{!h.activa ? "Dada de baja" : h.enReparacion ? "En reparacion" : "Operativa"}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditando(h)} className="rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-100">
                      Editar
                    </button>
                    {h.activa ? (
                      <button type="button" onClick={() => setEliminacion({ herramienta: h, tipo: "logica" })} className="rounded border border-amber-300 px-2 py-1 text-amber-700 hover:bg-amber-50">
                        Dar de baja
                      </button>
                    ) : (
                      <button type="button" onClick={() => reactivar(h)} className="rounded border border-green-300 px-2 py-1 text-green-700 hover:bg-green-50">
                        Reactivar
                      </button>
                    )}
                    <button type="button" onClick={() => setEliminacion({ herramienta: h, tipo: "fisica" })} className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50">
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!isLoading && herramientas.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-3 text-slate-500">No hay herramientas cargadas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        abierto={eliminacion !== null}
        titulo={eliminacion?.tipo === "fisica" ? "Eliminar herramienta definitivamente" : "Dar de baja la herramienta"}
        mensaje={
          eliminacion?.tipo === "fisica"
            ? `"${eliminacion.herramienta.nombre}" se borrara de la base de datos y no se podra recuperar.`
            : `"${eliminacion?.herramienta.nombre}" dejara de verse en la vista publica. Podes reactivarla despues.`
        }
        textoConfirmar={eliminacion?.tipo === "fisica" ? "Eliminar" : "Dar de baja"}
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setEliminacion(null)}
      />
    </div>
  );
}
