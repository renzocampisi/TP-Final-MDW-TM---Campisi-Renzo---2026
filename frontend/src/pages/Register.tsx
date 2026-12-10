// Pagina de registro. Todo usuario nuevo se crea con rol "user" (lo asigna el backend).
// Better Auth inicia la sesion automaticamente despues de registrarse.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router";
import { signUp, traducirErrorAuth, useSession } from "../lib/auth-client";
import { registerSchema, type RegisterForm } from "../schemas";
import { CampoTexto } from "../components/CampoTexto";

export function Register() {
  const { data: session } = useSession();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", repetirPassword: "" },
  });

  if (session && !isSubmitting) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async ({ name, email, password }: RegisterForm) => {
    const { error } = await signUp.email({ name, email, password });
    if (error) {
      setError("root.servidor", { message: traducirErrorAuth(error) });
      return;
    }
    navigate("/", { replace: true });
  };

  return (
    <section className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">Crear cuenta</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
        <CampoTexto etiqueta="Nombre" autoComplete="name" {...register("name")} error={errors.name?.message} />
        <CampoTexto etiqueta="Email" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} />
        <CampoTexto
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          {...register("password")}
          error={errors.password?.message}
        />
        <CampoTexto
          etiqueta="Repetir contraseña"
          type="password"
          autoComplete="new-password"
          {...register("repetirPassword")}
          error={errors.repetirPassword?.message}
        />

        {errors.root?.servidor && (
          <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {errors.root.servidor.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-marca-600 py-2 font-medium text-white hover:bg-marca-700 disabled:opacity-50"
        >
          {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        ¿Ya tenes cuenta?{" "}
        <Link to="/login" className="font-medium text-marca-700 underline">
          Ingresar
        </Link>
      </p>
    </section>
  );
}
