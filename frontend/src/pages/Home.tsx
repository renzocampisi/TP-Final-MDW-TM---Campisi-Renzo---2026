// Vista PUBLICA (no requiere sesion): muestra las obras y herramientas activas que vienen del backend.
// Los datos salen de RTK Query: cuando el admin crea/modifica/borra algo, esta vista se actualiza sola.
import { useGetHerramientasQuery, useGetObrasQuery } from "../store/api";
import { formatearFecha, formatearPrecio } from "../lib/formato";

export function Home() {
  const obras = useGetObrasQuery();
  const herramientas = useGetHerramientasQuery();

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-900">Obras</h2>
        {obras.isLoading && <p className="text-slate-500">Cargando obras...</p>}
        {obras.isError && <p className="text-red-600">No se pudieron cargar las obras.</p>}
        {obras.data?.length === 0 && <p className="text-slate-500">Todavia no hay obras cargadas.</p>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {obras.data?.map((obra) => (
            <article key={obra._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">{obra.nombre}</h3>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${obra.finalizada ? "bg-slate-100 text-slate-600" : "bg-green-100 text-green-700"}`}
                >
                  {obra.finalizada ? "Finalizada" : "En curso"}
                </span>
              </div>
              <p className="text-sm text-slate-600">{obra.direccion}</p>
              <p className="mt-2 text-sm text-slate-500">Inicio: {formatearFecha(obra.fechaInicio)}</p>
              <p className="text-sm text-slate-500">Presupuesto: {formatearPrecio(obra.presupuesto)}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold text-slate-900">Herramientas</h2>
        {herramientas.isLoading && <p className="text-slate-500">Cargando herramientas...</p>}
        {herramientas.isError && <p className="text-red-600">No se pudieron cargar las herramientas.</p>}
        {herramientas.data?.length === 0 && <p className="text-slate-500">Todavia no hay herramientas cargadas.</p>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {herramientas.data?.map((h) => (
            <article key={h._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs text-slate-500">{h.codigo}</span>
                {h.enReparacion && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">En reparacion</span>}
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{h.nombre}</h3>
              <p className="text-sm text-slate-600">{h.marca}</p>
              <p className="mt-2 text-sm text-slate-500">
                Ubicacion: {h.obra ? h.obra.nombre : "Deposito"}
              </p>
              <p className="text-sm text-slate-500">Precio: {formatearPrecio(h.precio)}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
