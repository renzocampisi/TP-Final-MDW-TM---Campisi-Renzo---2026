// Protege rutas privadas. Se usa como "envoltorio" en el router:
//  - sin sesion -> redirige a /login
//  - con sesion pero sin el rol pedido -> muestra "Acceso denegado"
//  - todo bien -> muestra la pagina (<Outlet />)
import { Navigate, Outlet, useLocation, Link } from "react-router";
import { useSession } from "../lib/auth-client";
import type { Rol } from "../types";

interface Props {
  rol?: Rol; // si se indica, ademas de la sesion se exige este rol
}

export function ProtectedRoute({ rol }: Props) {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  // Mientras se consulta la sesion al backend, mostramos un mensaje de carga.
  if (isPending) {
    return <p className="text-slate-500">Verificando sesion...</p>;
  }

  if (!session) {
    // state.from: guarda a donde queria ir, para volver ahi despues del login.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (rol && session.user.role !== rol) {
    return (
      <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800">
        <h2 className="text-lg font-semibold">Acceso denegado</h2>
        <p className="mt-1 text-sm">No tenes permisos para ver esta pagina.</p>
        <Link to="/" className="mt-3 inline-block text-sm font-medium underline">
          Volver al inicio
        </Link>
      </section>
    );
  }

  return <Outlet />;
}
