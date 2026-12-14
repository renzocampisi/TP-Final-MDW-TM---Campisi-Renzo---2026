// Panel de usuarios y sesiones (solo admin): listar usuarios, cambiar roles y ver/revocar sesiones.
// Todo lo resuelve el plugin "admin" de Better Auth: el backend ya trae estos endpoints
// (/api/auth/admin/*) y verifica que quien los llama tenga rol admin.
import { useEffect, useState } from "react";
import { authClient, useSession } from "../../lib/auth-client";
import { ConfirmModal } from "../../components/ConfirmModal";
import type { Rol } from "../../types";

interface Usuario {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  createdAt: Date;
}

interface Sesion {
  token: string;
  createdAt: Date;
  expiresAt: Date;
  userAgent?: string | null;
  ipAddress?: string | null;
}

// El historial muestra como mucho las 10 sesiones mas recientes (vencidas incluidas,
// asi se sigue viendo cuando fue la ultima vez que el usuario ingreso).
const MAXIMO_SESIONES = 10;

// Ordena las sesiones de la mas reciente a la mas vieja.
function ordenarPorRecientes(sesiones: Sesion[]): Sesion[] {
  return [...sesiones].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function AdminUsuarios() {
  const { data: sesionActual } = useSession();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  // Sesiones de cada usuario, guardadas por id: { "idDelUsuario": [sesion1, sesion2] }
  const [sesiones, setSesiones] = useState<Record<string, Sesion[]>>({});
  const [aRevocar, setARevocar] = useState<{ usuario: Usuario; sesion: Sesion } | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const cargarUsuarios = async () => {
    const { data, error } = await authClient.admin.listUsers({ query: { limit: 100 } });
    if (error) setAviso({ tipo: "error", texto: "No se pudieron cargar los usuarios" });
    else setUsuarios(data.users);
    setCargando(false);
  };

  // useEffect con [] -> se ejecuta una sola vez, cuando se abre la pagina.
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cambiarRol = async (usuario: Usuario, rol: Rol) => {
    const { error } = await authClient.admin.setRole({ userId: usuario.id, role: rol });
    if (error) {
      setAviso({ tipo: "error", texto: "No se pudo cambiar el rol" });
      return;
    }
    setAviso({ tipo: "ok", texto: `${usuario.name} ahora tiene rol ${rol}` });
    cargarUsuarios();
  };

  const verSesiones = async (usuario: Usuario) => {
    const { data, error } = await authClient.admin.listUserSessions({ userId: usuario.id });
    if (error) {
      setAviso({ tipo: "error", texto: "No se pudieron cargar las sesiones" });
      return;
    }
    setSesiones((anteriores) => ({ ...anteriores, [usuario.id]: data.sessions }));
  };

  // El boton funciona como interruptor: si las sesiones ya estan desplegadas las oculta,
  // y si no, las pide al backend (asi siempre se ven actualizadas al abrirlas).
  const alternarSesiones = (usuario: Usuario) => {
    if (sesiones[usuario.id]) {
      setSesiones((anteriores) => {
        const { [usuario.id]: _oculta, ...resto } = anteriores;
        return resto;
      });
      return;
    }
    verSesiones(usuario);
  };

  // Revocar = borrar la sesion de la base. Ese navegador queda deslogueado en su proximo request.
  const confirmarRevocar = async () => {
    if (!aRevocar) return;
    const { error } = await authClient.admin.revokeUserSession({ sessionToken: aRevocar.sesion.token });
    if (error) setAviso({ tipo: "error", texto: "No se pudo revocar la sesion" });
    else setAviso({ tipo: "ok", texto: `Sesion de ${aRevocar.usuario.name} revocada` });
    await verSesiones(aRevocar.usuario); // refresca la lista de sesiones
    setARevocar(null);
  };

  if (cargando) return <p className="text-slate-500">Cargando usuarios...</p>;

  return (
    <div className="flex flex-col gap-4">
      {aviso && (
        <p role="status" className={`rounded p-2 text-sm ${aviso.tipo === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {aviso.texto}
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {usuarios.map((usuario) => {
          const esUnoMismo = usuario.id === sesionActual?.user.id;
          const sesionesAbiertas = Boolean(sesiones[usuario.id]);
          const todas = sesionesAbiertas ? ordenarPorRecientes(sesiones[usuario.id]) : [];
          const visibles = todas.slice(0, MAXIMO_SESIONES);
          return (
            <li key={usuario.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {usuario.name} {esUnoMismo && <span className="text-xs text-slate-500">(vos)</span>}
                  </p>
                  <p className="text-sm text-slate-500">{usuario.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    Rol
                    {/* Un admin no puede quitarse el rol a si mismo (se quedaria sin acceso al panel) */}
                    <select
                      value={usuario.role ?? "user"}
                      disabled={esUnoMismo}
                      onChange={(e) => cambiarRol(usuario, e.target.value as Rol)}
                      className="rounded border border-slate-300 px-2 py-1 disabled:bg-slate-100"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => alternarSesiones(usuario)}
                    aria-expanded={sesionesAbiertas}
                    className="rounded border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    {sesionesAbiertas ? "Ocultar sesiones" : "Ver sesiones"}
                  </button>
                </div>
              </div>

              {/* Historial de sesiones: se despliega con "Ver sesiones" y se oculta con "Ocultar sesiones".
                  Muestra las 10 mas recientes, de la mas nueva a la mas vieja. */}
              {sesionesAbiertas && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  {todas.length === 0 && <p className="text-sm text-slate-500">Sin sesiones registradas.</p>}
                  {todas.length > MAXIMO_SESIONES && (
                    <p className="mb-2 text-xs text-slate-500">
                      Mostrando las {MAXIMO_SESIONES} mas recientes de {todas.length} sesiones registradas.
                    </p>
                  )}
                  <ul className="flex flex-col gap-2">
                    {visibles.map((sesion) => {
                      const vencida = new Date(sesion.expiresAt).getTime() <= Date.now();
                      return (
                        <li key={sesion.token} className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                          <span>
                            Inicio: {new Date(sesion.createdAt).toLocaleString("es-AR")} · {vencida ? "Vencio" : "Vence"}:{" "}
                            {new Date(sesion.expiresAt).toLocaleDateString("es-AR")}
                            <span className="block text-xs text-slate-400">{sesion.userAgent || "Navegador desconocido"}</span>
                            {sesion.token === sesionActual?.session.token && (
                              <span className="text-xs font-medium text-marca-700">Esta es tu sesion actual</span>
                            )}
                          </span>
                          {/* Una sesion vencida ya no da acceso: no hace falta revocarla */}
                          {vencida ? (
                            <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-500">Vencida</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setARevocar({ usuario, sesion })}
                              className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50"
                            >
                              Revocar
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <ConfirmModal
        abierto={aRevocar !== null}
        titulo="Revocar sesion"
        mensaje={`Se cerrara esta sesion de ${aRevocar?.usuario.name}. Va a tener que volver a iniciar sesion en ese navegador.`}
        textoConfirmar="Revocar"
        onConfirmar={confirmarRevocar}
        onCancelar={() => setARevocar(null)}
      />
    </div>
  );
}
