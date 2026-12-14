import { Request, Response } from "express";
import { Herramienta } from "../models/Herramienta.js";
import { Obra } from "../models/Obra.js";
import { esErrorDeDuplicado } from "../lib/errores.js";

async function validarObra(obraId: string | null | undefined): Promise<string | null> {
  if (!obraId) return null; // sin obra = en el deposito, es valido
  const obra = await Obra.findOne({ _id: obraId, activa: true });
  return obra ? null : "La obra seleccionada no existe o fue dada de baja";
}

// Con ?todas=true tambien trae las dadas de baja (lo usa el panel de administracion).
export async function listarHerramientas(req: Request, res: Response): Promise<void> {
  try {
    const filtro = req.query.todas === "true" ? {} : { activa: true };
    const herramientas = await Herramienta.find(filtro)
      .populate("obra", "nombre direccion")
      .sort({ nombre: 1 });
    res.status(200).json(herramientas);
  } catch (error) {
    console.error("[herramientas] error al listar:", error);
    res.status(500).json({ error: "No se pudieron obtener las herramientas" });
  }
}

export async function obtenerHerramienta(req: Request, res: Response): Promise<void> {
  try {
    const herramienta = await Herramienta.findById(req.params.id).populate("obra", "nombre direccion");
    if (!herramienta) {
      res.status(404).json({ error: "Herramienta no encontrada" });
      return;
    }
    res.status(200).json(herramienta);
  } catch (error) {
    console.error("[herramientas] error al obtener:", error);
    res.status(500).json({ error: "No se pudo obtener la herramienta" });
  }
}

export async function crearHerramienta(req: Request, res: Response): Promise<void> {
  try {
    const errorObra = await validarObra(req.body.obra);
    if (errorObra) {
      res.status(400).json({ error: errorObra });
      return;
    }

    const herramienta = await Herramienta.create(req.body);
    res.status(201).json(herramienta);
  } catch (error) {
    if (esErrorDeDuplicado(error)) {
      res.status(400).json({ error: "Ya existe una herramienta con ese codigo" });
      return;
    }
    console.error("[herramientas] error al crear:", error);
    res.status(500).json({ error: "No se pudo crear la herramienta" });
  }
}

export async function modificarHerramienta(req: Request, res: Response): Promise<void> {
  try {
    const errorObra = await validarObra(req.body.obra);
    if (errorObra) {
      res.status(400).json({ error: errorObra });
      return;
    }

    const herramienta = await Herramienta.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!herramienta) {
      res.status(404).json({ error: "Herramienta no encontrada" });
      return;
    }
    res.status(200).json(herramienta);
  } catch (error) {
    if (esErrorDeDuplicado(error)) {
      res.status(400).json({ error: "Ya existe una herramienta con ese codigo" });
      return;
    }
    console.error("[herramientas] error al modificar:", error);
    res.status(500).json({ error: "No se pudo modificar la herramienta" });
  }
}

// DELETE /api/herramientas/:id -> BAJA LOGICA (activa = false, se puede recuperar).
// DELETE /api/herramientas/:id?fisica=true -> BAJA FISICA (se borra de la base).
export async function eliminarHerramienta(req: Request, res: Response): Promise<void> {
  try {
    const esFisica = req.query.fisica === "true";

    const herramienta = esFisica
      ? await Herramienta.findByIdAndDelete(req.params.id)
      : await Herramienta.findByIdAndUpdate(req.params.id, { activa: false }, { new: true });

    if (!herramienta) {
      res.status(404).json({ error: "Herramienta no encontrada" });
      return;
    }

    res.status(200).json({
      mensaje: esFisica ? "Herramienta eliminada definitivamente" : "Herramienta dada de baja",
    });
  } catch (error) {
    console.error("[herramientas] error al eliminar:", error);
    res.status(500).json({ error: "No se pudo eliminar la herramienta" });
  }
}
