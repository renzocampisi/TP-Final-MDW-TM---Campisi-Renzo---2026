import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Falta la variable MONGODB_URI. Revisa tu archivo .env (ver .env.example).");
  }

  await mongoose.connect(uri);
  console.log("[mongodb] conectado");
}
