import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import { toNodeHandler } from "better-auth/node";
import { connectDB } from "./config/db.js";
import { auth } from "./lib/auth.js";
import obrasRouter from "./routes/obras.routes.js";
import herramientasRouter from "./routes/herramientas.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// IMPORTANTE: va ANTES de express.json() porque Better Auth lee el body por su cuenta.
// "*splat" es el comodin de Express 5 (significa "cualquier cosa despues de /api/auth/").
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.use("/api/obras", obrasRouter);
app.use("/api/herramientas", herramientasRouter);

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Cualquier ruta que no exista responde 404 en JSON (por defecto Express devuelve HTML).
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Errores no atrapados. El caso tipico es un body con JSON mal escrito: express.json() lo marca con status 400.
app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (error.status === 400) {
    res.status(400).json({ error: "El JSON enviado no es valido" });
    return;
  }
  console.error("[server] error no controlado:", error);
  res.status(500).json({ error: "Error interno del servidor" });
});

async function startServer(): Promise<void> {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("No se pudo iniciar el servidor:", error);
  process.exit(1);
});
