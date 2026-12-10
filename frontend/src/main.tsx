// Punto de entrada del frontend: monta React en el <div id="root"> del index.html.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router";
import { store } from "./store";
import { router } from "./router";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Provider: hace que el store de Redux este disponible en toda la app */}
    <Provider store={store}>
      {/* RouterProvider: muestra la pagina que corresponde a la URL actual */}
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>
);
