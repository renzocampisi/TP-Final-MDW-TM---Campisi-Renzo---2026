// Validaciones del formulario de herramientas. Son las mismas reglas que valida el backend.
import { z } from "zod";

export const herramientaSchema = z.object({
  nombre: z.string().trim().min(2, { error: "El nombre debe tener al menos 2 caracteres" }).max(100),
  marca: z.string().trim().min(1, { error: "La marca es obligatoria" }).max(60),
  codigo: z
    .string()
    .trim()
    .min(3, { error: "El codigo debe tener al menos 3 caracteres" })
    .max(20, { error: "El codigo no puede superar los 20 caracteres" }),
  precio: z.number({ error: "El precio es obligatorio" }).min(0, { error: "El precio no puede ser negativo" }),
  fechaCompra: z.string().min(1, { error: "La fecha de compra es obligatoria" }),
  enReparacion: z.boolean(),
  obra: z.string(), // id de la obra elegida en el <select>, o "" si queda en el deposito
  activa: z.boolean(),
});

export type HerramientaForm = z.infer<typeof herramientaSchema>;

// Lo que se manda al backend: igual al formulario, pero "sin obra" viaja como null.
export type HerramientaPayload = Omit<HerramientaForm, "obra"> & { obra: string | null };
