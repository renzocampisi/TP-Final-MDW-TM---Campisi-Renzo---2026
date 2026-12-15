import { z } from "zod";

export const crearObraSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(3, { error: "El nombre debe tener al menos 3 caracteres" })
    .max(100, { error: "El nombre no puede superar los 100 caracteres" }),
  direccion: z
    .string({ error: "La direccion es obligatoria" })
    .trim()
    .min(3, { error: "La direccion debe tener al menos 3 caracteres" })
    .max(150, { error: "La direccion no puede superar los 150 caracteres" }),
  fechaInicio: z.coerce.date({ error: "La fecha de inicio no es valida" }),
  presupuesto: z
    .number({ error: "El presupuesto debe ser un numero" })
    .min(0, { error: "El presupuesto no puede ser negativo" }),
  finalizada: z.boolean().optional(),
  activa: z.boolean().optional(),
});

// Para modificar, todos los campos son opcionales (se puede cambiar solo uno), pero tiene que venir al menos uno.
export const modificarObraSchema = crearObraSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, { error: "Envia al menos un campo para modificar" });
