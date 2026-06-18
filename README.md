# Agro e-commerce — Prueba Técnica Full Stack

Monorepo con **NestJS + MongoDB** (backend), **Angular 20** (frontend) y **Docker**.

```
agro-ecommerce/
├── docker-compose.yml      # MongoDB + Backend (Frontend se añade en Ej.2)
├── .env.example            # plantilla de variables (copiar a .env)
├── backend/                # API REST NestJS
│   ├── Dockerfile          # imagen de desarrollo con hot-reload
│   └── src/
│       ├── config/         # configuración + validación Joi (fail-fast)
│       ├── health/         # health check real (ping a Mongo) con Terminus
│       └── products/       # esqueleto del módulo de productos (CRUD en Ej.1)
└── frontend/               # Angular 20 (Ej.2)
```

## 🚀 Cómo levantarlo

Requisitos: **Docker** y **Docker Compose**. No necesitas Node ni pnpm en tu máquina.

```bash
cp .env.example .env        # ajusta las credenciales
docker compose up --build
```

| Recurso | URL |
|---|---|
| Frontend (Angular) | http://localhost:4200 |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |
| Health check | http://localhost:3000/health |
| Productos | http://localhost:3000/products |

El backend **espera a que MongoDB esté saludable** (`depends_on: condition: service_healthy`) antes de arrancar. Gracias al bind-mount + `nest start --watch`, cualquier cambio en `backend/src` recarga en caliente.

## 🔐 Seguridad de configuración

- Credenciales de Mongo **solo por variables de entorno** (`MONGO_USER`, `MONGO_PASSWORD`).
- `.env` está en `.gitignore`; solo se versiona `.env.example`.
- La app **no arranca** si falta o es inválida alguna variable (validación Joi).

## 🔑 Endpoints

| Método | Ruta | Protección |
|---|---|---|
| POST | `/auth/register` | pública |
| POST | `/auth/login` | pública |
| GET | `/auth/me` | JWT |
| GET | `/products` | pública (paginada: `?page=&limit=&category=&search=`) |
| GET | `/products/:id` | pública |
| POST | `/products` | JWT + rol `admin` |
| PATCH | `/products/:id` | JWT + rol `admin` |
| DELETE | `/products/:id` | JWT + rol `admin` |
| GET | `/movements` | JWT (paginado, filtro `?productId=`) |
| GET | `/health` | pública |

> Para probar las escrituras: registra un usuario con `"role":"admin"`, haz login,
> copia el `accessToken` y úsalo como `Authorization: Bearer <token>` (botón
> **Authorize** en Swagger).

## 🌱 Datos de prueba (seed automático)

Al arrancar, el backend ejecuta un **seed idempotente** ([`src/seed`](backend/src/seed/seed.service.ts)):

- Si la colección de productos está **vacía** → inserta **14 productos** agropecuarios.
- Crea dos usuarios si no existen:

| Email | Contraseña | Rol |
|---|---|---|
| `admin@agro.com` | `secret123` | **admin** (puede crear/editar/eliminar) |
| `user@agro.com` | `secret123` | **user** (solo lectura) |

**Idempotencia + persistencia:** los datos viven en el volumen `mongo_data`, así que
**reiniciar NO recrea ni duplica** la base (`restart`, `stop/start`, `down` sin `-v`
conservan todo; el seed detecta que ya hay datos y no hace nada). Solo
`docker compose down -v` borra el volumen, y en el siguiente arranque el seed
vuelve a poblar desde cero. Para desactivarlo (p. ej. en producción):
`SEED_ON_STARTUP=false`.

## 🛠️ Troubleshooting

**Cambié dependencias en `package.json` y el contenedor no las encuentra.**
El bind-mount usa un volumen anónimo para `node_modules`; tras añadir deps hay que
renovarlo para que se repueble desde la imagen:

```bash
docker compose up --build -d --renew-anon-volumes
```

## 🗺️ Estado de los ejercicios

- [x] **Setup**: estructura monorepo + Docker + NestJS funcional
- [x] **Ej.1**: Auth JWT + RBAC + CRUD productos + paginación + validaciones + Swagger
- [x] **Ej.2**: Frontend Angular 20 (Material + NgRx SignalStore + guard + interceptor)
- [ ] **Ej.3–5**: Documento PDF (arquitectura, rendimiento, seguridad)

## 🖥️ Frontend (Angular 20)

```bash
# Opción A — con Docker (recomendado, ya incluido en docker compose up)
docker compose up --build -d frontend   # http://localhost:4200

# Opción B — local con ng serve (requiere Node 22.x + pnpm)
cd frontend && pnpm install && pnpm start
```

- **Rutas**: `/login`, `/register`, `/products` (protegida por `authGuard`).
- **State**: `@ngrx/signals` (`AuthStore`, `ProductsStore`) con `loading`/`error`.
- **Interceptor**: añade `Authorization: Bearer` y traduce 401/403 a mensajes amigables (MatSnackBar).
- **UI**: Angular Material (MatTable + MatPaginator + MatDialog), responsive mobile-first.
- Lecturas visibles para todos; los botones crear/editar/eliminar solo aparecen para `admin`.

## 🧪 Pruebas

Unitarias + integración (sin e2e). **60 pruebas** en total.

```bash
# Backend — Jest + mongodb-memory-server (Mongoose real en memoria)
cd backend && pnpm install && pnpm test        # 28 pruebas (unit + integración)
pnpm test:cov                                   # con cobertura

# Frontend — Vitest + AnalogJS (jsdom, headless)
cd frontend && pnpm install && pnpm test        # 32 pruebas
```

Sin Node/herramientas locales, vía Docker (el backend necesita **glibc**, no Alpine,
para `mongodb-memory-server`):

```bash
docker run --rm -v "$PWD/backend:/app" -v /app/node_modules -w /app node:22 \
  sh -c "corepack enable && pnpm install && pnpm test"
docker run --rm -v "$PWD/frontend:/app" -v /app/node_modules -w /app node:22 \
  sh -c "corepack enable && pnpm install && pnpm test"
```

> En Apple Silicon, si `mongodb-memory-server` no encuentra el binario ARM, fuerza la
> distro: `MONGOMS_DISTRO=ubuntu-22.04 pnpm test`.

## 📚 Documentación

- [`docs/DECISIONES.md`](docs/DECISIONES.md) — registro de decisiones de arquitectura y diseño (ADR), con el porqué de cada elección.
- [`docs/MEJORAS_FUTURAS.md`](docs/MEJORAS_FUTURAS.md) — backlog técnico de mejoras conscientemente diferidas.
- [`docs/USO_IA.md`](docs/USO_IA.md) — herramientas de IA usadas, prompts y validación.
