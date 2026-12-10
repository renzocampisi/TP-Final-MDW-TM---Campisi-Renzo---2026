// Tipos de los datos que devuelve el backend (misma forma que los modelos de Mongoose).
// El JSON no trae tipos, asi que los declaramos a mano para que TypeScript nos ayude.

export interface Obra {
  _id: string;
  nombre: string;
  direccion: string;
  fechaInicio: string; // las fechas llegan como texto ISO: "2026-03-15T00:00:00.000Z"
  presupuesto: number;
  finalizada: boolean;
  activa: boolean;
}

export interface Herramienta {
  _id: string;
  nombre: string;
  marca: string;
  codigo: string;
  precio: number;
  fechaCompra: string;
  enReparacion: boolean;
  // El backend hace populate: llega la obra con su nombre, o null si esta en el deposito.
  obra: { _id: string; nombre: string; direccion: string } | null;
  activa: boolean;
}

export type Rol = "admin" | "user";
