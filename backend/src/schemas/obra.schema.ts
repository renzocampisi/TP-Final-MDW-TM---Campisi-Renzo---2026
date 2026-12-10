// Reglas de validacion (Zod) para crear y modificar obras.
// Se usan en las rutas con el middleware validateBody, antes de llegar al controller.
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
  // z.coerce.date() convierte el texto "2026-03-15" en una fecha real.
  fechaInicio: z.coerce.date({ error: "La fecha de inicio no es valida" }),
  presupuesto: z
    .number({ error: "El presupuesto debe ser un numero" })
    .min(0, { error: "El presupuesto no puede ser negativo" }),
  finalizada: z.boolean().optional(),
  activa: z.boolean().optional(),
});

// Para modificar, todos los campos son opcionales (se puede cambiar solo uno).
export const modificarObraSchema = crearObraSchema.partial();
