import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Proxy: todo lo que empiece con /api se reenvia al backend (puerto 3000).
    // Asi el navegador cree que front y back son el mismo sitio: la cookie de sesion
    // funciona sin configurar CORS. En Render se hace lo mismo con una regla "Rewrite".
    proxy: { "/api": "http://localhost:3000" },
  },
});
