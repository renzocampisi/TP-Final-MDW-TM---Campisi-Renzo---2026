// Formulario para crear o editar una obra (React Hook Form + validacion con Zod).
// Si recibe una obra, carga sus datos para editarla; si recibe null, sirve para crear una nueva.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { obraSchema, type ObraPayload } from "../schemas";
import { obtenerMensajeError } from "../store/api";
import { fechaParaInput } from "../lib/formato";
import type { Obra } from "../types";
import { CampoTexto } from "./CampoTexto";

const obraVacia: ObraPayload = {
  nombre: "",
  direccion: "",
  fechaInicio: "",
  presupuesto: NaN, // NaN = input numerico vacio
  finalizada: false,
  activa: true,
};

interface Props {
  obra: Obra | null;
  onGuardar: (datos: ObraPayload) => Promise<void>;
  onCancelar: () => void;
}

export function ObraForm({ obra, onGuardar, onCancelar }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ObraPayload>({
    resolver: zodResolver(obraSchema),
    // values: cuando cambia la obra a editar, el formulario se vuelve a llenar solo.
    values: obra
      ? {
          nombre: obra.nombre,
          direccion: obra.direccion,
          fechaInicio: fechaParaInput(obra.fechaInicio),
          presupuesto: obra.presupuesto,
          finalizada: obra.finalizada,
          activa: obra.activa,
        }
      : obraVacia,
  });

  const onSubmit = async (datos: ObraPayload) => {
    try {
      await onGuardar(datos);
      reset(obraVacia); // limpia el formulario despues de guardar
    } catch (error) {
      // Si el backend rechaza los datos (400), mostramos su mensaje.
      setError("root.servidor", { message: obtenerMensajeError(error) });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-slate-900">{obra ? `Editando: ${obra.nombre}` : "Nueva obra"}</h3>

      <div className="grid gap-3 sm:grid-cols-2">
        <CampoTexto etiqueta="Nombre" {...register("nombre")} error={errors.nombre?.message} />
        <CampoTexto etiqueta="Direccion" {...register("direccion")} error={errors.direccion?.message} />
        <CampoTexto etiqueta="Fecha de inicio" type="date" {...register("fechaInicio")} error={errors.fechaInicio?.message} />
        {/* valueAsNumber: React Hook Form entrega un numero en vez de texto */}
        <CampoTexto
          etiqueta="Presupuesto ($)"
          type="number"
          min={0}
          {...register("presupuesto", { valueAsNumber: true })}
          error={errors.presupuesto?.message}
        />
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("finalizada")} /> Finalizada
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
          {isSubmitting ? "Guardando..." : obra ? "Guardar cambios" : "Crear obra"}
        </button>
        {obra && (
          <button type="button" onClick={onCancelar} className="rounded border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100">
            Cancelar edicion
          </button>
        )}
      </div>
    </form>
  );
}
