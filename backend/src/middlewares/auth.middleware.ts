// Middlewares de seguridad. Se ejecutan ANTES del controller y deciden si el request puede seguir.
import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";

// 1) requireAuth: exige que haya una sesion iniciada.
//    Better Auth lee la cookie de sesion y la busca en la base. Si no hay sesion -> 401.
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });

    if (!session) {
      res.status(401).json({ error: "Tenes que iniciar sesion" });
      return;
    }

    req.user = session.user; // lo guardamos para que lo usen los siguientes middlewares
    next();
  } catch (error) {
    console.error("[auth] error al leer la sesion:", error);
    res.status(500).json({ error: "No se pudo verificar la sesion" });
  }
}

// 2) requireAdmin: exige que el usuario tenga rol "admin". Siempre va DESPUES de requireAuth.
//    Si esta logueado pero es "user" -> 403 (no tiene permisos).
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: "No tenes permisos para realizar esta accion" });
    return;
  }
  next();
}
