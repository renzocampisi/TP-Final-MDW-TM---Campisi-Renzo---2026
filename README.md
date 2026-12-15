# ObraTools

Aplicación web full stack para que una empresa constructora gestione sus **herramientas** y las **obras** donde se utilizan.

- Cualquier visitante puede ver, sin iniciar sesión, las obras activas (en curso y finalizadas) y el inventario de herramientas con su ubicación (en qué obra está cada una o si está en el depósito).
- Los usuarios registrados tienen el rol `user` por defecto.
- Los administradores (`admin`) cuentan con un panel para dar de alta, modificar, dar de baja y eliminar obras y herramientas, y para administrar usuarios, roles y sesiones.

> Trabajo Práctico Final — Metodologías y Desarrollos Web, Turno Mañana — Universidad Abierta Interamericana, 2026.

**Demo en línea:** [https://obratools.onrender.com](https://obratools.onrender.com) · API: [https://obratools-api-mkj8.onrender.com](https://obratools-api-mkj8.onrender.com/health)

## Índice

- [Integrantes](#integrantes)
- [Funcionalidades](#funcionalidades)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Requisitos previos](#requisitos-previos)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Variables de entorno](#variables-de-entorno)
- [API REST](#api-rest)
- [Despliegue](#despliegue)
- [Metodología de trabajo](#metodología-de-trabajo)

## Integrantes

| Integrante | Modelos a cargo | Requisitos opcionales |
|---|---|---|
| Renzo Campisi | `obras` y `herramientas` | Panel de administración de sesiones y permisos |

## Funcionalidades

**Vista pública (`/`)**
- Listado de obras activas: nombre, dirección, fecha de inicio, presupuesto y estado (en curso o finalizada).
- Listado de herramientas activas: código, marca, precio, ubicación y si están en reparación.

**Autenticación**
- Registro, inicio y cierre de sesión con email y contraseña. Usuarios y sesiones se guardan en MongoDB.
- Validación del lado del cliente: campos vacíos, email inválido, contraseña corta, contraseñas que no coinciden.
- Mensajes de error visibles, por ejemplo ante credenciales inválidas.
- Roles `user` (por defecto) y `admin`.

**Panel de administración (`/admin`, solo `admin`)**
- **Obras y herramientas:** listado, alta, modificación, baja lógica, reactivación y baja física. Toda eliminación pide confirmación en una ventana modal.
- **Usuarios y sesiones:** listado de usuarios, cambio de rol, historial de las últimas 10 sesiones de cada usuario y revocación de las sesiones activas.

**Control de acceso**
- Entrar por URL a una ruta privada sin sesión redirige a `/login`.
- Un usuario con rol `user` no puede acceder al panel: ve "Acceso denegado" y la API le responde `403`.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Backend | Node.js 22, Express 5, TypeScript |
| Base de datos | MongoDB Atlas (NoSQL) con Mongoose |
| Validación | Zod (backend y frontend) |
| Autenticación | Better Auth: email y contraseña, plugin `admin` para roles y sesiones |
| Frontend | React 19, Vite, TypeScript, React Router, React Hook Form, Tailwind CSS |
| Estado global | Redux Toolkit y RTK Query |
| Despliegue | Render: Web Service para el backend y Static Site para el frontend |

## Arquitectura

Monorepo con dos proyectos independientes que se comunican por una **API REST** en JSON:

```
Navegador ──> Frontend (React)  ──/api──>  Backend (Express)  ──>  MongoDB Atlas
              RTK Query (estado)           rutas -> middlewares
              React Router (vistas)        -> controllers -> modelos (Mongoose)
```

- **Mismo origen:** el frontend siempre llama a rutas relativas `/api/...`. En desarrollo, el proxy de Vite las reenvía al backend. En producción lo hace una regla *rewrite* del Static Site de Render. Así la cookie de sesión queda en el dominio del frontend y no hace falta configurar CORS.
- **Backend en capas:**
  1. `routes/` asocia cada método y URL con sus middlewares y su controller.
  2. `middlewares/` verifica la sesión (401), el rol (403), el id (400) y el body con Zod (400).
  3. `controllers/` consulta la base y arma la respuesta HTTP.
  4. `models/` define los esquemas de Mongoose.
- **Bajas:** `DELETE /api/<recurso>/:id` hace una baja lógica (`activa: false`): el registro deja de verse en la vista pública, pero se puede reactivar. Con `?fisica=true` se elimina el documento de la base.
- **Relación entre modelos:** cada herramienta puede referenciar una obra (`ref: "Obra"`). El listado usa `populate` para traer el nombre de la obra. Si una obra se elimina definitivamente, sus herramientas vuelven al depósito.
- **Estado global en el frontend:** RTK Query guarda en caché los listados. Cada creación, modificación o eliminación invalida esa caché, así la vista pública se actualiza sola.

## Estructura del repositorio

```
backend/
  src/
    config/db.ts          Conexión a MongoDB
    lib/auth.ts           Configuración de Better Auth
    middlewares/          requireAuth, requireAdmin, validateBody, validateId
    models/               Obra, Herramienta
    schemas/              Validaciones con Zod
    controllers/          Lógica de cada endpoint
    routes/               Definición de rutas
    seed.ts               Datos de ejemplo
    server.ts             Punto de entrada
  .env.example
frontend/
  src/
    store/                Store de Redux y endpoints de RTK Query
    lib/                  Cliente de Better Auth y utilidades
    schemas/              Validaciones de formularios con Zod
    router/               Rutas y ProtectedRoute
    layouts/              Estructura común (barra de navegación)
    components/           Formularios, modal de confirmación, inputs
    pages/                Home, Login, Register y panel admin
```

## Requisitos previos

- [Node.js](https://nodejs.org/) 22 o superior (incluye npm).
- Una base de datos MongoDB. Recomendado: un cluster gratuito (M0) de [MongoDB Atlas](https://www.mongodb.com/atlas).
- Git.

## Instalación y ejecución local

**1. Clonar el repositorio**

```bash
git clone https://github.com/renzocampisi/TP-Final-MDW-TM---Campisi-Renzo---2026.git
cd TP-Final-MDW-TM---Campisi-Renzo---2026
```

**2. Configurar y levantar el backend**

```bash
cd backend
npm install
cp .env.example .env      # en Windows (PowerShell): Copy-Item .env.example .env
```

Completar el archivo `.env` (ver [Variables de entorno](#variables-de-entorno)) y luego:

```bash
npm run seed    # opcional: carga datos de ejemplo y los usuarios de prueba
npm run dev     # levanta la API en http://localhost:3000
```

**3. Levantar el frontend** (en otra terminal)

```bash
cd frontend
npm install
npm run dev     # abre la app en http://localhost:5173
```

**4. Obtener un usuario administrador**

Hay dos opciones:
- Ejecutar `npm run seed` con las variables `SEED_ADMIN_*` completas.
- Registrarse desde la app y cambiar el campo `role` a `"admin"` en la colección `user` de la base. Después hay que cerrar sesión y volver a ingresar.

### Scripts disponibles

| Proyecto | Comando | Descripción |
|---|---|---|
| backend | `npm run dev` | Servidor en modo desarrollo (se reinicia al guardar) |
| backend | `npm run build` | Compila TypeScript a `dist/` |
| backend | `npm start` | Ejecuta la versión compilada |
| backend | `npm run seed` | Carga datos de ejemplo y usuarios de prueba |
| frontend | `npm run dev` | Servidor de desarrollo de Vite |
| frontend | `npm run build` | Verifica tipos y genera la versión de producción en `dist/` |

## Variables de entorno

Solo el **backend** usa variables de entorno. Están todas listadas, sin valores, en [`backend/.env.example`](backend/.env.example). El archivo `.env` real nunca se sube al repositorio.

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | No | Puerto del servidor. Por defecto `3000`. En Render se asigna solo. |
| `MONGODB_URI` | Sí | Cadena de conexión de MongoDB Atlas, incluyendo el nombre de la base. Ej.: `mongodb+srv://<usuario>:<contraseña>@<cluster>/obratools` |
| `BETTER_AUTH_SECRET` | Sí | Clave secreta para firmar las sesiones. Generar una con `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BETTER_AUTH_URL` | Sí | URL pública del **frontend**. Local: `http://localhost:5173`. Producción: la URL del Static Site. |
| `SEED_ADMIN_EMAIL` | Solo para el seed | Email del usuario de prueba con rol `admin` |
| `SEED_ADMIN_PASSWORD` | Solo para el seed | Contraseña del usuario `admin` de prueba (mínimo 8 caracteres) |
| `SEED_USER_EMAIL` | Solo para el seed | Email del usuario de prueba con rol `user` |
| `SEED_USER_PASSWORD` | Solo para el seed | Contraseña del usuario `user` de prueba (mínimo 8 caracteres) |

El **frontend** no necesita variables de entorno: llama siempre a `/api` en su mismo dominio.

## API REST

Todas las respuestas son JSON. Los errores tienen la forma `{ "error": "mensaje" }`. Los de validación agregan `"detalles"` con los errores de cada campo. Una ruta inexistente responde `404` y un body con JSON mal escrito responde `400`, también en JSON. Para modificar hay que enviar al menos un campo; un body vacío responde `400`.

### Obras — `/api/obras`

| Acción | Método | Ruta | Acceso | Respuesta |
|---|---|---|---|---|
| Listar | GET | `/api/obras` | Público | `200`: obras activas. `?todas=true` incluye las dadas de baja. |
| Obtener | GET | `/api/obras/:id` | Público | `200`, `400` (id inválido), `404` |
| Crear | POST | `/api/obras` | Admin | `201`, `400`, `401`, `403` |
| Modificar | PUT | `/api/obras/:id` | Admin | `200`, `400`, `401`, `403`, `404` |
| Baja lógica | DELETE | `/api/obras/:id` | Admin | `200`, `401`, `403`, `404` |
| Baja física | DELETE | `/api/obras/:id?fisica=true` | Admin | `200`, `401`, `403`, `404` |

Atributos: `nombre` (texto), `direccion` (texto), `fechaInicio` (fecha), `presupuesto` (número), `finalizada` (booleano) y `activa` (booleano, indica la baja lógica).

### Herramientas — `/api/herramientas`

Mismas rutas y códigos de respuesta que obras. Además, crear o modificar responde `400` si el código ya existe o si la obra indicada no existe.

Atributos: `nombre` (texto), `marca` (texto), `codigo` (texto único), `precio` (número), `fechaCompra` (fecha), `enReparacion` (booleano), `obra` (referencia a una obra, o `null` si está en el depósito) y `activa` (booleano).

### Autenticación — `/api/auth/*` (Better Auth)

| Acción | Método | Ruta |
|---|---|---|
| Registro | POST | `/api/auth/sign-up/email` |
| Inicio de sesión | POST | `/api/auth/sign-in/email` |
| Cierre de sesión | POST | `/api/auth/sign-out` |
| Sesión actual | GET | `/api/auth/get-session` |
| Administración de usuarios y sesiones | — | `/api/auth/admin/*` (solo `admin`) |

## Despliegue

Ambos proyectos se despliegan en [Render](https://render.com) y la base de datos está en MongoDB Atlas.

| Componente | Servicio |
|---|---|
| Frontend | [https://obratools.onrender.com](https://obratools.onrender.com) |
| Backend | [https://obratools-api-mkj8.onrender.com](https://obratools-api-mkj8.onrender.com/health) |
| Base de datos | MongoDB Atlas (cluster M0) |

**MongoDB Atlas:** en *Network Access*, permitir el acceso desde `0.0.0.0/0`, porque las IP de Render cambian.

**Backend (Render → New → Web Service)**

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install --include=dev && npm run build` |
| Start Command | `npm start` |
| Variables | `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (URL del frontend) y `NODE_VERSION=22` |

`--include=dev` hace falta porque TypeScript es una dependencia de desarrollo y se necesita para compilar.

**Frontend (Render → New → Static Site)**

| Campo | Valor |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Variables | `NODE_VERSION=22` |

Reglas de *Redirects/Rewrites*, en este orden:

| Source | Destination | Action |
|---|---|---|
| `/api/*` | `https://obratools-api-mkj8.onrender.com/api/*` | Rewrite |
| `/*` | `/index.html` | Rewrite |

- La primera regla reenvía las llamadas a la API al backend, igual que el proxy de Vite en desarrollo.
- La segunda permite recargar la página en cualquier ruta de React Router sin obtener un error 404.

> En el plan gratuito, el backend se suspende tras un rato sin uso. La primera solicitud puede demorar unos 50 segundos.

## Metodología de trabajo

- El desarrollo se realiza en la rama `dev`. Todo cambio se incorpora a `main` mediante **Pull Request**, con una descripción de lo realizado y de cómo verificarlo. No hay commits directos sobre `main`.
- Los commits son granulares y siguen el formato [Conventional Commits](https://www.conventionalcommits.org/es/): `feat`, `fix`, `docs`, `chore`.
- Ningún secreto se versiona: `.env` está en `.gitignore` y `git log --all -- "*.env"` no devuelve resultados.
