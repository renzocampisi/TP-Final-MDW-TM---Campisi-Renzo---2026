import { Link } from "react-router";

export function NotFound() {
  return (
    <section className="text-center">
      <h2 className="text-2xl font-semibold text-slate-900">Pagina no encontrada</h2>
      <Link to="/" className="mt-3 inline-block text-marca-700 underline">
        Volver al inicio
      </Link>
    </section>
  );
}
