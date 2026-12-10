// Cliente de Better Auth para React. Habla con las rutas /api/auth/* del backend.
import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

// Sin baseURL: usa el mismo dominio del front (el proxy de Vite / Render reenvia /api al backend).
export const authClient = createAuthClient({
  plugins: [adminClient()], // agrega authClient.admin.* (listar usuarios, cambiar roles, sesiones)
});

// useSession(): hook que devuelve la sesion actual { data, isPending } y se actualiza solo.
export const { useSession, signIn, signUp, signOut } = authClient;

// Better Auth responde los errores en ingles: traducimos los mas comunes.
const mensajesAuth: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email o contraseña incorrectos",
  USER_ALREADY_EXISTS: "Ya existe una cuenta con ese email",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe una cuenta con ese email",
  PASSWORD_TOO_SHORT: "La contraseña es demasiado corta",
  INVALID_EMAIL: "El email no es valido",
};

export function traducirErrorAuth(error: { code?: string; message?: string }): string {
  return (error.code && mensajesAuth[error.code]) || error.message || "Ocurrio un error, intenta de nuevo";
}
