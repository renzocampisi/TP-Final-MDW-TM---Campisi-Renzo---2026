// Controller de obras: recibe el request, habla con la base (modelo Obra) y arma la respuesta.
// Cuando llega aca, los datos y el id ya fueron validados por los middlewares de la ruta.
import { Request, Response } from "express";
import { Obra } from "../models/Obra.js";
import { Herramienta } from "../models/Herramienta.js";

// GET /api/obras -> lista las obras activas.
// Con ?todas=true tambien trae las dadas de baja (lo usa el panel de administracion).
export async function listarObras(req: Request, res: Response): Promise<void> {
  try {
    const filtro = req.query.todas === "true" ? {} : { activa: true };
    const obras = await Obra.find(filtro).sort({ fechaInicio: -1 });
    res.status(200).json(obras);
  } catch (error) {
    console.error("[obras] error al listar:", error);
    res.status(500).json({ error: "No se pudieron obtener las obras" });
  }
}

// GET /api/obras/:id -> una obra por su id.
export async function obtenerObra(req: Request, res: Response): Promise<void> {
  try {
    const obra = await Obra.findById(req.params.id);
    if (!obra) {
      res.status(404).json({ error: "Obra no encontrada" });
      return;
    }
    res.status(200).json(obra);
  } catch (error) {
    console.error("[obras] error al obtener:", error);
    res.status(500).json({ error: "No se pudo obtener la obra" });
  }
}

// POST /api/obras -> crea una obra. Responde 201 (creado).
export async function crearObra(req: Request, res: Response): Promise<void> {
  try {
    const obra = await Obra.create(req.body);
    res.status(201).json(obra);
  } catch (error) {
    console.error("[obras] error al crear:", error);
    res.status(500).json({ error: "No se pudo crear la obra" });
  }
}

// PUT /api/obras/:id -> modifica una obra.
export async function modificarObra(req: Request, res: Response): Promise<void> {
  try {
    // new: true -> devuelve la obra ya modificada. runValidators -> respeta las reglas del modelo.
    const obra = await Obra.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!obra) {
      res.status(404).json({ error: "Obra no encontrada" });
      return;
    }
    res.status(200).json(obra);
  } catch (error) {
    console.error("[obras] error al modificar:", error);
    res.status(500).json({ error: "No se pudo modificar la obra" });
  }
}

// DELETE /api/obras/:id -> BAJA LOGICA: no borra el documento, lo marca activa = false.
//                          Deja de verse en la vista publica, pero se puede recuperar.
// DELETE /api/obras/:id?fisica=true -> BAJA FISICA: borra el documento de la base para siempre.
export async function eliminarObra(req: Request, res: Response): Promise<void> {
  try {
    const esFisica = req.query.fisica === "true";

    const obra = esFisica
      ? await Obra.findByIdAndDelete(req.params.id)
      : await Obra.findByIdAndUpdate(req.params.id, { activa: false }, { new: true });

    if (!obra) {
      res.status(404).json({ error: "Obra no encontrada" });
      return;
    }

    // Si la obra se borro para siempre, sus herramientas vuelven al deposito (obra = null).
    if (esFisica) {
      await Herramienta.updateMany({ obra: obra._id }, { obra: null });
    }

    res.status(200).json({
      mensaje: esFisica ? "Obra eliminada definitivamente" : "Obra dada de baja",
    });
  } catch (error) {
    console.error("[obras] error al eliminar:", error);
    res.status(500).json({ error: "No se pudo eliminar la obra" });
  }
}
