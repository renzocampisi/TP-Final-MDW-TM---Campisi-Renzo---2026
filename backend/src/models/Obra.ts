// Modelo Obra: una obra de construccion donde se usan herramientas.
// Define como se guarda cada obra en la coleccion "obras" de MongoDB.
import { Schema, model } from "mongoose";

export interface IObra {
  nombre: string; // texto
  direccion: string; // texto
  fechaInicio: Date; // fecha
  presupuesto: number; // numero
  finalizada: boolean; // booleano: la obra ya termino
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
  { timestamps: true } // agrega createdAt y updatedAt automaticamente
);

export const Obra = model<IObra>("Obra", obraSchema);
