// Middlewares de validacion de datos de entrada. Si algo esta mal, cortan el request con un 400.
import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { z, ZodType } from "zod";

// validateBody: revisa req.body con un schema de Zod (ver carpeta schemas/).
// Ejemplo de respuesta si falla:
// { "error": "Los datos enviados no son validos", "detalles": { "nombre": ["El nombre es obligatorio"] } }
export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        error: "Los datos enviados no son validos",
        detalles: z.flattenError(result.error).fieldErrors,
      });
      return;
    }

    req.body = result.data; // datos ya limpios (sin espacios de mas, fechas convertidas, etc.)
    next();
  };
}

// validateId: revisa que el :id de la URL tenga formato de id de MongoDB (24 caracteres hexadecimales).
export function validateId(req: Request, res: Response, next: NextFunction): void {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "El id enviado no es valido" });
    return;
  }
  next();
}
