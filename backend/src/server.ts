import "dotenv/config";
import express, { Request, Response } from "express";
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
