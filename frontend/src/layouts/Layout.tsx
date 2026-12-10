// Estructura comun a todas las paginas: barra de navegacion arriba y el contenido abajo (<Outlet />).
import { Link, NavLink, Outlet } from "react-router";
import { signOut, useSession } from "../lib/auth-client";

export function Layout() {
  const { data: session } = useSession();
  const usuario = session?.user;

  // Cierra la sesion (Better Auth la borra de la base) y vuelve a la pagina de inicio.
  // Se recarga la pagina completa para limpiar cualquier dato guardado en memoria.
  const cerrarSesion = async () => {
    await signOut();
    window.location.replace("/");
  };

  const estiloLink = ({ isActive }: { isActive: boolean }) =>
    `rounded px-3 py-1.5 text-sm hover:bg-white/15 ${isActive ? "bg-white/20" : ""}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-marca-600 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <Link to="/" className="text-xl font-bold">
            ObraTools
          </Link>

          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={estiloLink}>
              Inicio
            </NavLink>

            {/* El link al panel solo se muestra a los admin (igual la ruta esta protegida) */}
            {usuario?.role === "admin" && (
              <NavLink to="/admin" className={estiloLink}>
                Panel admin
              </NavLink>
            )}

            {usuario ? (
              <>
                <span className="px-2 text-sm text-white/80">
                  {usuario.name} ({usuario.role})
                </span>
                <button type="button" onClick={cerrarSesion} className="rounded bg-white/20 px-3 py-1.5 text-sm hover:bg-white/30">
                  Cerrar sesion
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={estiloLink}>
                  Ingresar
                </NavLink>
                <NavLink to="/register" className={estiloLink}>
                  Registrarse
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        <Outlet />
      </main>
    </div>
  );
}
