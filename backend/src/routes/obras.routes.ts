// Rutas de obras: une cada (metodo HTTP + URL) con sus middlewares y su controller.
// Lectura: publica. Escritura: solo admin (requireAuth -> 401 sin sesion, requireAdmin -> 403 sin permiso).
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
