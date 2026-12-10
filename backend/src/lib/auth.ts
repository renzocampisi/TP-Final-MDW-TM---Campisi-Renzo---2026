// Configuracion de Better Auth: la libreria que maneja registro, login, logout y sesiones.
// Guarda usuarios y sesiones en NUESTRA base de MongoDB (colecciones "user", "session" y "account").
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const baseURL = process.env.BETTER_AUTH_URL;

if (!mongoUri || !baseURL) {
  throw new Error("Faltan MONGODB_URI o BETTER_AUTH_URL. Revisa tu archivo .env (ver .env.example).");
}

// Better Auth usa el driver oficial de MongoDB (no Mongoose). Se conecta solo en la primera consulta.
const client = new MongoClient(mongoUri);

export const auth = betterAuth({
  // URL publica que ve el navegador. Es la del FRONTEND, porque las llamadas a /api
  // llegan al backend a traves del proxy (Vite en local, rewrite de Render en produccion).
  baseURL,
  // La clave secreta se lee sola de la variable BETTER_AUTH_SECRET.
  database: mongodbAdapter(client.db(), { client }),
  emailAndPassword: {
    enabled: true, // registro e inicio de sesion con email y contraseña (minimo 8 caracteres)
  },
  // Plugin admin: agrega el campo "role" a cada usuario ("user" por defecto)
  // y endpoints para que un admin liste usuarios, cambie roles y revoque sesiones.
  plugins: [admin()],
});
