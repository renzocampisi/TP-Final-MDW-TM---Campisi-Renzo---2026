import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { z, ZodType } from "zod";

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // formErrors: errores generales que no son de un campo (ej: "Envia al menos un campo para modificar").
      const { formErrors, fieldErrors } = z.flattenError(result.error);
      res.status(400).json({
        error: formErrors[0] ?? "Los datos enviados no son validos",
        detalles: fieldErrors,
      });
      return;
    }

    req.body = result.data; // datos ya limpios (sin espacios de mas, fechas convertidas, etc.)
    next();
  };
}

export function validateId(req: Request, res: Response, next: NextFunction): void {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "El id enviado no es valido" });
    return;
  }
  next();
}
