// Rutas de herramientas. Lectura: publica. Escritura: solo admin.
import { Router } from "express";
import {
  listarHerramientas,
  obtenerHerramienta,
  crearHerramienta,
  modificarHerramienta,
  eliminarHerramienta,
} from "../controllers/herramientas.controller.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js";
import { validateBody, validateId } from "../middlewares/validate.js";
import { crearHerramientaSchema, modificarHerramientaSchema } from "../schemas/herramienta.schema.js";

const router = Router();

router.get("/", listarHerramientas);
router.get("/:id", validateId, obtenerHerramienta);
router.post("/", requireAuth, requireAdmin, validateBody(crearHerramientaSchema), crearHerramienta);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  validateId,
  validateBody(modificarHerramientaSchema),
  modificarHerramienta
);
router.delete("/:id", requireAuth, requireAdmin, validateId, eliminarHerramienta);

export default router;
