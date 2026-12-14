import { Schema, model } from "mongoose";

export interface IObra {
  nombre: string;
  direccion: string;
  fechaInicio: Date;
  presupuesto: number;
  finalizada: boolean;
  activa: boolean; // booleano: false = dada de baja (baja logica)
}

const obraSchema = new Schema<IObra>(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 100 },
    direccion: { type: String, required: true, trim: true, maxlength: 150 },
    fechaInicio: { type: Date, required: true },
    presupuesto: { type: Number, required: true, min: 0 },
    finalizada: { type: Boolean, default: false },
    activa: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Obra = model<IObra>("Obra", obraSchema);
