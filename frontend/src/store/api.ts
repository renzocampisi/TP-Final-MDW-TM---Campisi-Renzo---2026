import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Herramienta, Obra } from "../types";
import type { ObraPayload, HerramientaPayload } from "../schemas";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  // Tags: las queries "proveen" un tag y las mutations lo "invalidan".
  // Cuando se crea/modifica/borra algo, RTK Query vuelve a pedir los listados solo.
  // Asi los cambios del panel admin se ven al instante en la vista publica.
  tagTypes: ["Obras", "Herramientas"],
  endpoints: (build) => ({
    getObras: build.query<Obra[], { todas?: boolean } | void>({
      query: (args) => (args?.todas ? "/obras?todas=true" : "/obras"),
      providesTags: ["Obras"],
    }),
    crearObra: build.mutation<Obra, ObraPayload>({
      query: (body) => ({ url: "/obras", method: "POST", body }),
      invalidatesTags: ["Obras"],
    }),
    modificarObra: build.mutation<Obra, { id: string; datos: Partial<ObraPayload> }>({
      query: ({ id, datos }) => ({ url: `/obras/${id}`, method: "PUT", body: datos }),
      invalidatesTags: ["Obras", "Herramientas"], // las herramientas muestran el nombre de la obra
    }),
    eliminarObra: build.mutation<{ mensaje: string }, { id: string; fisica: boolean }>({
      query: ({ id, fisica }) => ({ url: `/obras/${id}${fisica ? "?fisica=true" : ""}`, method: "DELETE" }),
      invalidatesTags: ["Obras", "Herramientas"],
    }),

    getHerramientas: build.query<Herramienta[], { todas?: boolean } | void>({
      query: (args) => (args?.todas ? "/herramientas?todas=true" : "/herramientas"),
      providesTags: ["Herramientas"],
    }),
    crearHerramienta: build.mutation<Herramienta, HerramientaPayload>({
      query: (body) => ({ url: "/herramientas", method: "POST", body }),
      invalidatesTags: ["Herramientas"],
    }),
    modificarHerramienta: build.mutation<Herramienta, { id: string; datos: Partial<HerramientaPayload> }>({
      query: ({ id, datos }) => ({ url: `/herramientas/${id}`, method: "PUT", body: datos }),
      invalidatesTags: ["Herramientas"],
    }),
    eliminarHerramienta: build.mutation<{ mensaje: string }, { id: string; fisica: boolean }>({
      query: ({ id, fisica }) => ({
        url: `/herramientas/${id}${fisica ? "?fisica=true" : ""}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Herramientas"],
    }),
  }),
});

export const {
  useGetObrasQuery,
  useCrearObraMutation,
  useModificarObraMutation,
  useEliminarObraMutation,
  useGetHerramientasQuery,
  useCrearHerramientaMutation,
  useModificarHerramientaMutation,
  useEliminarHerramientaMutation,
} = api;

export function obtenerMensajeError(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data as { error?: string; detalles?: Record<string, string[]> } | undefined;
    const mensajesPorCampo = Object.values(data?.detalles ?? {}).flat();
    if (mensajesPorCampo.length > 0) return mensajesPorCampo.join(". ");
    if (data?.error) return data.error;
  }
  return "No se pudo conectar con el servidor";
}
