// Validaciones del lado del cliente para login y registro (React Hook Form + Zod).
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, { error: "El email es obligatorio" }).pipe(z.email({ error: "El email no es valido" })),
  password: z.string().min(1, { error: "La contraseña es obligatoria" }),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, { error: "El nombre debe tener al menos 2 caracteres" }),
    email: z.string().trim().min(1, { error: "El email es obligatorio" }).pipe(z.email({ error: "El email no es valido" })),
    password: z.string().min(8, { error: "La contraseña debe tener al menos 8 caracteres" }),
    repetirPassword: z.string().min(1, { error: "Repeti la contraseña" }),
  })
  // refine: validacion que compara dos campos. Si falla, el error se muestra en "repetirPassword".
  .refine((datos) => datos.password === datos.repetirPassword, {
    error: "Las contraseñas no coinciden",
    path: ["repetirPassword"],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
