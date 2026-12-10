// Pagina de inicio de sesion. Valida en el cliente (campos vacios, email mal escrito)
// y muestra el error del servidor si las credenciales son incorrectas.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { signIn, traducirErrorAuth, useSession } from "../lib/auth-client";
import { loginSchema, type LoginForm } from "../schemas";
import { CampoTexto } from "../components/CampoTexto";

export function Login() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  // Pagina a la que queria ir antes de que lo mandaran al login (la guarda ProtectedRoute).
  const destino = (location.state as { from?: string } | null)?.from ?? "/";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema), // conecta las reglas de Zod con el formulario
    defaultValues: { email: "", password: "" },
  });

  // Si ya tiene sesion, no tiene sentido mostrar el login.
  if (session && !isSubmitting) {
    return <Navigate to={destino} replace />;
  }

  // Solo se ejecuta si pasaron las validaciones del cliente.
  const onSubmit = async (datos: LoginForm) => {
    const { error } = await signIn.email(datos);
    if (error) {
      // "root.servidor": error general del formulario (no de un campo puntual)
      setError("root.servidor", { message: traducirErrorAuth(error) });
      return;
    }
    navigate(destino, { replace: true });
  };

  return (
    <section className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">Iniciar sesion</h2>

      {/* noValidate: desactiva la validacion del navegador para usar la nuestra (Zod) */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
        <CampoTexto etiqueta="Email" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} />
        <CampoTexto
          etiqueta="Contraseña"
          type="password"
          autoComplete="current-password"
          {...register("password")}
          error={errors.password?.message}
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
          {isSubmitting ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        ¿No tenes cuenta?{" "}
        <Link to="/register" className="font-medium text-marca-700 underline">
          Registrate
        </Link>
      </p>
    </section>
  );
}
