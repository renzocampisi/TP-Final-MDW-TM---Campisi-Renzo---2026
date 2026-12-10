// Modelo Herramienta: una herramienta de la empresa, que puede estar asignada a una obra.
// Define como se guarda cada herramienta en la coleccion "herramientas" de MongoDB.
import { Schema, model, Types } from "mongoose";

export interface IHerramienta {
  nombre: string; // texto
  marca: string; // texto
  codigo: string; // texto unico, ej: "TAL-001"
  precio: number; // numero
  fechaCompra: Date; // fecha
  enReparacion: boolean; // booleano
  obra: Types.ObjectId | null; // relacion: id de la obra donde esta (null = en el deposito)
  activa: boolean; // booleano: false = dada de baja (baja logica)
}

const herramientaSchema = new Schema<IHerramienta>(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 100 },
    marca: { type: String, required: true, trim: true, maxlength: 60 },
    // unique: MongoDB no permite dos herramientas con el mismo codigo.
    codigo: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 20 },
    precio: { type: Number, required: true, min: 0 },
    fechaCompra: { type: Date, required: true },
    enReparacion: { type: Boolean, default: false },
    // ref: "Obra" permite usar .populate("obra") para traer los datos de la obra en vez de solo el id.
    obra: { type: Schema.Types.ObjectId, ref: "Obra", default: null },
    activa: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Herramienta = model<IHerramienta>("Herramienta", herramientaSchema);
