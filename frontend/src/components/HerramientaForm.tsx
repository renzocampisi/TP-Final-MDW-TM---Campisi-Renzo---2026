// Formulario para crear o editar una herramienta (React Hook Form + validacion con Zod).
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { herramientaSchema, type HerramientaForm as HerramientaFormValues, type HerramientaPayload } from "../schemas";
import { obtenerMensajeError, useGetObrasQuery } from "../store/api";
import { fechaParaInput } from "../lib/formato";
import type { Herramienta } from "../types";
import { CampoTexto } from "./CampoTexto";

const herramientaVacia: HerramientaFormValues = {
  nombre: "",
  marca: "",
  codigo: "",
  precio: NaN,
  fechaCompra: "",
  enReparacion: false,
  obra: "",
  activa: true,
};

interface Props {
  herramienta: Herramienta | null;
  onGuardar: (datos: HerramientaPayload) => Promise<void>;
  onCancelar: () => void;
}

export function HerramientaForm({ herramienta, onGuardar, onCancelar }: Props) {
  // Obras activas para el <select> de "Ubicacion".
  const { data: obras = [] } = useGetObrasQuery();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<HerramientaFormValues>({
    resolver: zodResolver(herramientaSchema),
    values: herramienta
      ? {
          nombre: herramienta.nombre,
          marca: herramienta.marca,
          codigo: herramienta.codigo,
          precio: herramienta.precio,
          fechaCompra: fechaParaInput(herramienta.fechaCompra),
          enReparacion: herramienta.enReparacion,
          obra: herramienta.obra?._id ?? "",
          activa: herramienta.activa,
        }
      : herramientaVacia,
  });

  const onSubmit = async (datos: HerramientaFormValues) => {
    try {
      // El <select> usa "" para "Deposito"; el backend espera null.
      await onGuardar({ ...datos, obra: datos.obra || null });
      reset(herramientaVacia);
    } catch (error) {
      setError("root.servidor", { message: obtenerMensajeError(error) });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-slate-900">
        {herramienta ? `Editando: ${herramienta.nombre}` : "Nueva herramienta"}
      </h3>

      <div className="grid gap-3 sm:grid-cols-2">
        <CampoTexto etiqueta="Nombre" {...register("nombre")} error={errors.nombre?.message} />
        <CampoTexto etiqueta="Marca" {...register("marca")} error={errors.marca?.message} />
        <CampoTexto etiqueta="Codigo (ej: TAL-001)" {...register("codigo")} error={errors.codigo?.message} />
        <CampoTexto
          etiqueta="Precio ($)"
          type="number"
          min={0}
          {...register("precio", { valueAsNumber: true })}
          error={errors.precio?.message}
        />
        <CampoTexto etiqueta="Fecha de compra" type="date" {...register("fechaCompra")} error={errors.fechaCompra?.message} />

        <label className="flex flex-col gap-1 text-sm text-slate-700">
          Ubicacion
          <select {...register("obra")} className="w-full rounded border border-slate-300 px-3 py-2">
            <option value="">Deposito</option>
            {obras.map((obra) => (
              <option key={obra._id} value={obra._id}>
                {obra.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("enReparacion")} /> En reparacion
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("activa")} /> Activa (visible en la vista publica)
        </label>
      </div>

      {errors.root?.servidor && (
        <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
          {errors.root.servidor.message}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-marca-600 px-4 py-2 font-medium text-white hover:bg-marca-700 disabled:opacity-50"
        >
          {isSubmitting ? "Guardando..." : herramienta ? "Guardar cambios" : "Crear herramienta"}
        </button>
        {herramienta && (
          <button type="button" onClick={onCancelar} className="rounded border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100">
            Cancelar edicion
          </button>
        )}
      </div>
    </form>
  );
}
