// Le "enseña" a TypeScript que req.user existe. Lo completa authMiddleware con el usuario logueado.
import type { auth } from "../lib/auth.js";

type SessionUser = (typeof auth.$Infer.Session)["user"];

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export {};
