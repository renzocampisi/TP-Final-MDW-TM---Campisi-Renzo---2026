// Validaciones del formulario de obras. Son las mismas reglas que valida el backend.
import { z } from "zod";

export const obraSchema = z.object({
  nombre: z.string().trim().min(3, { error: "El nombre debe tener al menos 3 caracteres" }).max(100),
  direccion: z.string().trim().min(3, { error: "La direccion debe tener al menos 3 caracteres" }).max(150),
  fechaInicio: z.string().min(1, { error: "La fecha de inicio es obligatoria" }), // "AAAA-MM-DD"
  // Si el input numerico queda vacio llega NaN, y z.number() lo rechaza con este mensaje.
  presupuesto: z
    .number({ error: "El presupuesto es obligatorio" })
    .min(0, { error: "El presupuesto no puede ser negativo" }),
  finalizada: z.boolean(),
  activa: z.boolean(),
});

// Lo que se manda al backend es lo mismo que tiene el formulario.
export type ObraPayload = z.infer<typeof obraSchema>;
