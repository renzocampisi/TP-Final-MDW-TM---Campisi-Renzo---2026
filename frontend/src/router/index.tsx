// Todas las rutas de la app en un solo lugar.
//   Publicas: "/", "/login", "/register"
//   Privadas (solo admin): "/admin/obras", "/admin/herramientas", "/admin/usuarios"
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "../layouts/Layout";
import { ProtectedRoute } from "./ProtectedRoute";
import { Home } from "../pages/Home";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { NotFound } from "../pages/NotFound";
import { AdminLayout } from "../pages/admin/AdminLayout";
import { AdminObras } from "../pages/admin/AdminObras";
import { AdminHerramientas } from "../pages/admin/AdminHerramientas";
import { AdminUsuarios } from "../pages/admin/AdminUsuarios";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },

      // Todo lo que esta adentro exige sesion iniciada Y rol "admin".
      {
        element: <ProtectedRoute rol="admin" />,
        children: [
          {
            path: "admin",
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="obras" replace /> }, // /admin -> /admin/obras
              { path: "obras", element: <AdminObras /> },
              { path: "herramientas", element: <AdminHerramientas /> },
              { path: "usuarios", element: <AdminUsuarios /> },
            ],
          },
        ],
      },

      { path: "*", element: <NotFound /> },
    ],
  },
]);
