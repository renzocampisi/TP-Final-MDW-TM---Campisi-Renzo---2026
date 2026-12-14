import { Router } from "express";
import { listarObras, obtenerObra, crearObra, modificarObra, eliminarObra } from "../controllers/obras.controller.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js";
import { validateBody, validateId } from "../middlewares/validate.js";
import { crearObraSchema, modificarObraSchema } from "../schemas/obra.schema.js";

const router = Router();

router.get("/", listarObras);
router.get("/:id", validateId, obtenerObra);
router.post("/", requireAuth, requireAdmin, validateBody(crearObraSchema), crearObra);
router.put("/:id", requireAuth, requireAdmin, validateId, validateBody(modificarObraSchema), modificarObra);
router.delete("/:id", requireAuth, requireAdmin, validateId, eliminarObra);

export default router;
