// Punto de entrada del backend: crea la app de Express, conecta la base y levanta el servidor.
import "dotenv/config"; // carga las variables del archivo .env en process.env
import express, { Request, Response } from "express";
import { connectDB } from "./config/db.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Permite leer el body de los requests en formato JSON (req.body).
app.use(express.json());

// Ruta simple para verificar que el servidor esta vivo.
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
