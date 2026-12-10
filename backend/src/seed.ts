// Script de datos de ejemplo. Se ejecuta con: npm run seed
// Carga obras, herramientas y dos usuarios de prueba (uno admin y uno user).
//
// Es seguro correrlo varias veces:
//   - las obras y herramientas solo se cargan si la coleccion esta VACIA (no pisa datos reales)
//   - los usuarios que ya existen no se vuelven a crear
//
// Los emails y contraseñas de los usuarios de prueba se leen del .env (nunca se escriben en el codigo).
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { auth } from "./lib/auth.js";
import { Obra } from "./models/Obra.js";
import { Herramienta } from "./models/Herramienta.js";

// Crea un usuario con Better Auth (asi la contraseña queda hasheada igual que en un registro normal).
async function crearUsuario(nombre: string, email: string | undefined, password: string | undefined, rol: "admin" | "user") {
  if (!email || !password) {
    console.log(`- Usuario ${rol}: omitido (faltan las variables SEED_${rol.toUpperCase()}_EMAIL / PASSWORD en el .env)`);
    return;
  }

  const coleccionUsuarios = mongoose.connection.collection("user");
  const existente = await coleccionUsuarios.findOne({ email });

  if (existente) {
    console.log(`- Usuario ${rol} (${email}): ya existia`);
  } else {
    await auth.api.signUpEmail({ body: { name: nombre, email, password } });
    console.log(`- Usuario ${rol} (${email}): creado`);
  }

  // Todo registro nuevo nace con rol "user": al admin le cambiamos el rol directo en la base.
  await coleccionUsuarios.updateOne({ email }, { $set: { role: rol } });
}

async function cargarObrasYHerramientas() {
  if ((await Obra.countDocuments()) > 0) {
    console.log("- Obras: ya habia datos, no se cargan de nuevo");
    return;
  }

  const [mitre, hospital, barrio, escuela] = await Obra.insertMany([
    { nombre: "Edificio Mitre", direccion: "Mitre 1250, Rosario", fechaInicio: "2026-03-02", presupuesto: 450000000 },
    { nombre: "Hospital Sur - Ampliacion", direccion: "Av. Pellegrini 3100, Rosario", fechaInicio: "2026-05-18", presupuesto: 820000000 },
    { nombre: "Barrio Los Alamos", direccion: "Ruta 34 km 4, Funes", fechaInicio: "2025-09-01", presupuesto: 1200000000 },
    { nombre: "Escuela N° 512 - Refaccion", direccion: "Bv. Oroño 2200, Rosario", fechaInicio: "2025-02-10", presupuesto: 95000000, finalizada: true },
    { nombre: "Local comercial Cordoba", direccion: "Cordoba 1580, Rosario", fechaInicio: "2026-10-05", presupuesto: 60000000 },
  ]);
  console.log("- Obras: 5 cargadas");

  await Herramienta.insertMany([
    { nombre: "Taladro percutor", marca: "Bosch", codigo: "TAL-001", precio: 185000, fechaCompra: "2025-06-10", obra: mitre._id },
    { nombre: "Amoladora angular 115mm", marca: "Makita", codigo: "AMO-001", precio: 132000, fechaCompra: "2025-04-22", obra: mitre._id },
    { nombre: "Hormigonera 150L", marca: "Czerweny", codigo: "HOR-001", precio: 980000, fechaCompra: "2024-11-03", obra: barrio._id },
    { nombre: "Martillo demoledor", marca: "DeWalt", codigo: "DEM-001", precio: 1250000, fechaCompra: "2025-01-15", obra: hospital._id },
    { nombre: "Nivel laser", marca: "Stanley", codigo: "LAS-001", precio: 410000, fechaCompra: "2025-08-30", obra: hospital._id },
    { nombre: "Sierra circular", marca: "Black+Decker", codigo: "SIE-001", precio: 145000, fechaCompra: "2024-07-19", enReparacion: true },
    { nombre: "Atornillador inalambrico", marca: "Milwaukee", codigo: "ATO-001", precio: 260000, fechaCompra: "2026-02-05", obra: barrio._id },
    { nombre: "Andamio tubular (modulo)", marca: "Acrow", codigo: "AND-001", precio: 350000, fechaCompra: "2023-10-12" },
    { nombre: "Soldadora inverter", marca: "Lusqtoff", codigo: "SOL-001", precio: 295000, fechaCompra: "2025-03-28", obra: escuela._id },
  ]);
  console.log("- Herramientas: 9 cargadas");
}

async function main() {
  await connectDB();
  console.log("Cargando datos de ejemplo...");

  await cargarObrasYHerramientas();
  await crearUsuario("Administrador", process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "admin");
  await crearUsuario("Usuario de prueba", process.env.SEED_USER_EMAIL, process.env.SEED_USER_PASSWORD, "user");

  console.log("Listo.");
}

main()
  .catch((error: unknown) => {
    console.error("Error al cargar los datos:", error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
