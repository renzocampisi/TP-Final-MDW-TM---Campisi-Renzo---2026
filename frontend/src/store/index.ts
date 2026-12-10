// Store de Redux: el "almacen" del estado global de la app.
// Solo tiene el reducer de RTK Query (cache de obras y herramientas).
// La sesion del usuario la maneja Better Auth con useSession().
import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  // El middleware de RTK Query se encarga de la cache y de volver a pedir datos.
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
});
