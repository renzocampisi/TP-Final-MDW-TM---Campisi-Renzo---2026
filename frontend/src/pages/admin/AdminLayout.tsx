// Estructura del panel de administracion: pestañas arriba y la seccion elegida abajo.
import { NavLink, Outlet } from "react-router";

export function AdminLayout() {
  const estiloPestaña = ({ isActive }: { isActive: boolean }) =>
    `rounded-t px-4 py-2 text-sm font-medium ${isActive ? "bg-white text-marca-700 border border-b-0 border-slate-200" : "text-slate-600 hover:text-slate-900"}`;

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold text-slate-900">Panel de administracion</h2>
      <nav className="flex gap-1 border-b border-slate-200">
        <NavLink to="obras" className={estiloPestaña}>
          Obras
        </NavLink>
        <NavLink to="herramientas" className={estiloPestaña}>
          Herramientas
        </NavLink>
        <NavLink to="usuarios" className={estiloPestaña}>
          Usuarios y sesiones
        </NavLink>
      </nav>
      <div className="pt-6">
        <Outlet />
      </div>
    </section>
  );
}
