import { z } from "zod";

export const crearHerramientaSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, { error: "El nombre debe tener al menos 2 caracteres" })
    .max(100, { error: "El nombre no puede superar los 100 caracteres" }),
  marca: z
    .string({ error: "La marca es obligatoria" })
    .trim()
    .min(1, { error: "La marca es obligatoria" })
    .max(60, { error: "La marca no puede superar los 60 caracteres" }),
  codigo: z
    .string({ error: "El codigo es obligatorio" })
    .trim()
    .toUpperCase()
    .min(3, { error: "El codigo debe tener al menos 3 caracteres" })
    .max(20, { error: "El codigo no puede superar los 20 caracteres" }),
  precio: z
    .number({ error: "El precio debe ser un numero" })
    .min(0, { error: "El precio no puede ser negativo" }),
  fechaCompra: z.coerce.date({ error: "La fecha de compra no es valida" }),
  enReparacion: z.boolean().optional(),
  // Id de la obra (24 caracteres hexadecimales) o null si la herramienta esta en el deposito.
  obra: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, { error: "La obra seleccionada no es valida" })
    .nullable()
    .optional(),
  activa: z.boolean().optional(),
});

export const modificarHerramientaSchema = crearHerramientaSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, { error: "Envia al menos un campo para modificar" });
