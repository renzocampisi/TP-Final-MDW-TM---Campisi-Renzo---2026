import { Schema, model, Types } from "mongoose";

export interface IHerramienta {
  nombre: string;
  marca: string;
  codigo: string;
  precio: number;
  fechaCompra: Date;
  enReparacion: boolean;
  obra: Types.ObjectId | null; // relacion: id de la obra donde esta (null = en el deposito)
  activa: boolean; // booleano: false = dada de baja (baja logica)
}

const herramientaSchema = new Schema<IHerramienta>(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 100 },
    marca: { type: String, required: true, trim: true, maxlength: 60 },
    codigo: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 20 },
    precio: { type: Number, required: true, min: 0 },
    fechaCompra: { type: Date, required: true },
    enReparacion: { type: Boolean, default: false },
    obra: { type: Schema.Types.ObjectId, ref: "Obra", default: null },
    activa: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Herramienta = model<IHerramienta>("Herramienta", herramientaSchema);
