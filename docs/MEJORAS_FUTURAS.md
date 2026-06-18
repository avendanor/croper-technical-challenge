# Mejoras Futuras (Backlog técnico)

> Lista de mejoras **conscientemente diferidas**: cosas que no se pidieron, que
> añadían complejidad innecesaria para el alcance de la prueba, o que son el
> siguiente paso natural de evolución. Se documentan para dejar claro que las
> simplificaciones fueron decisiones, no omisiones.
>
> Prioridad: 🔴 alta · 🟡 media · ⚪ baja. Esfuerzo: S (horas) · M (1-2 días) · L (varios días).
>
> Relacionado: decisiones tomadas en [`DECISIONES.md`](DECISIONES.md).

## Índice por área
- [Camino a microservicios](#camino-a-microservicios)
- [Seguridad](#seguridad)
- [Backend](#backend)
- [Frontend / UX](#frontend--ux)
- [DevOps / Infraestructura](#devops--infraestructura)
- [Testing / Calidad](#testing--calidad)
- [Datos / Modelo](#datos--modelo)

---

## Camino a microservicios

**Costuras ya hechas** (ver [ADR-025](DECISIONES.md#adr-025--costuras-para-microservicios-modular-monolith)):
✅ `SecurityModule` (verificación JWT descentralizada y reutilizable) · ✅ database-per-context
(conexiones `auth`/`catalog`) · ✅ seeding por dominio · ✅ módulos por bounded context.

Lo que falta para extraer servicios de verdad (cuando el dominio lo justifique):

### 🟡 Extraer `auth` y `catalog` como servicios + API Gateway · L
**Aporta:** cada bounded context como app Nest independiente detrás de un gateway
(o BFF) que enruta `/auth/*` y `/products/*`. La verificación JWT ya viaja con cada
servicio vía `SecurityModule`.

### 🟡 Contratos compartidos como paquete · M
**Hoy:** DTOs/tipos viven dentro del backend.
**Aporta:** un paquete `@agro/contracts` versionado (DTOs, eventos, payloads) para
que los servicios no se acoplen por copy-paste.

### 🟡 Comunicación asíncrona (event bus) · L
**Aporta:** transporte de microservicios de NestJS (NATS/RabbitMQ/Kafka) para
eventos de dominio (`ProductCreated`, etc.) y desacoplar servicios. Hoy todo es
in-process.

### ⚪ Patrón Outbox / Saga · L
**Aporta:** consistencia eventual entre servicios sin transacciones distribuidas
(outbox transaccional + sagas para flujos multi-servicio).

### ⚪ Observabilidad distribuida · M
**Aporta:** trazas distribuidas (OpenTelemetry), correlación de requests y métricas
por servicio — imprescindible al pasar de 1 a N procesos.

---

## Seguridad

### 🔴 Refresh tokens con rotación · M
**Hoy:** solo se emite un *access token* JWT de corta vida (ver [ADR-010](DECISIONES.md#adr-010--autenticación-jwt-con-passport-access-token)).
**Por qué se dejó fuera:** no se pidió y añade complejidad real — rotación, almacenamiento seguro del refresh, revocación, endpoint `/refresh`.
**Aporta:** sesiones largas sin reexponer credenciales y posibilidad de revocar sesiones.

### 🔴 Token en cookie httpOnly en vez de localStorage · M
**Hoy:** el JWT se guarda en `localStorage` (ver [ADR-022](DECISIONES.md#adr-022--token-en-localstorage-leído-por-el-interceptor)).
**Por qué se dejó fuera:** localStorage es lo más simple y suficiente para la prueba.
**Aporta:** mitiga robo de token por **XSS** (una cookie `httpOnly` no es accesible desde JS). Requiere CSRF protection a cambio.

### 🔴 Rate limiting / anti fuerza bruta · S
**Hoy:** sin límite de intentos en `/auth/login`.
**Por qué se dejó fuera:** fuera del alcance del Ej.1 (es tema del Ej.5 teórico).
**Aporta:** `@nestjs/throttler` para limitar peticiones; bloqueo progresivo tras N intentos fallidos. **Conecta directo con el Ejercicio 5.**

### 🟡 Endurecer CORS y cabeceras (Helmet) · S
**Hoy:** `app.enableCors()` abierto a todos los orígenes.
**Aporta:** whitelist de orígenes por entorno + `helmet` para cabeceras seguras (CSP, HSTS, etc.).

### 🟡 Gestión de secretos · M
**Hoy:** secretos en `.env` (git-ignored).
**Aporta:** Docker secrets / Vault / AWS Secrets Manager en producción, en vez de variables de entorno planas.

### 🟡 Política de contraseñas y bloqueo de cuenta · S
**Aporta:** validación de fortaleza, expiración, bloqueo temporal tras intentos fallidos.

### ⚪ Admin no auto-asignable · S
**Hoy:** `RegisterDto` permite elegir rol para facilitar pruebas (ver [ADR-014](DECISIONES.md#adr-014--rol-opcional-en-registerdto)).
**Aporta:** en producción, crear admins solo por seed o por un endpoint protegido de gestión de usuarios.

---

## Backend

### 🔴 Serialización de respuestas (DTOs de salida) · S
**Hoy:** los endpoints devuelven el documento Mongoose crudo (incluye `__v`, etc.).
**Aporta:** `class-transformer` + `ClassSerializerInterceptor` para exponer solo los campos deseados y ocultar internos. Respuestas estables y desacopladas del schema.

### 🟡 Filtro global de excepciones · S
**Aporta:** forma de error estandarizada (`{ statusCode, message, timestamp, path }`) en toda la API.

### 🟡 Versionado de API y prefijo global · S
**Aporta:** `/api/v1/...` para evolucionar sin romper clientes.

### 🟡 Logging estructurado y observabilidad · M
**Aporta:** `pino`/`nestjs-pino` (JSON logs), trazas, métricas (Prometheus), readiness/liveness separados del health actual.

### ⚪ Soft delete · S
**Hoy:** `DELETE` borra el documento.
**Aporta:** marcar `isActive=false` (el campo ya existe) en vez de borrar, conservando histórico.

---

## Frontend / UX

### ✅ Tabla → tarjetas en móvil · _Hecho ([ADR-026](DECISIONES.md#adr-026--design-system-con-tokens-scss-y-listado-responsive))_
Listado híbrido: tarjetas en móvil, tabla full-width en desktop (`BreakpointObserver`).

### ✅ Paginador en español (i18n) · _Hecho ([ADR-026](DECISIONES.md#adr-026--design-system-con-tokens-scss-y-listado-responsive))_
`MatPaginatorIntl` en español + `LOCALE_ID=es-CO`.

### ✅ Formato de precio con locale es-CO · _Hecho ([ADR-026](DECISIONES.md#adr-026--design-system-con-tokens-scss-y-listado-responsive))_
Precios como `COP $ 48.990` con agrupación es-CO.

### 🟡 Estados de carga y vacío pulidos · S
**Aporta:** *skeleton loaders* en la tabla y un *empty-state* con ilustración y CTA.

### ⚪ Errores de API mapeados al formulario · S
**Hoy:** los errores se muestran como toast/snackbar.
**Aporta:** mapear errores de validación del backend a cada campo del formulario.

### ⚪ Accesibilidad (a11y) y modo oscuro · M
**Aporta:** auditoría de foco/contraste/aria; el tema M3 ya facilita un *dark mode*.

---

## DevOps / Infraestructura

### 🔴 Dockerfiles de producción (multi-stage) · M
**Hoy:** solo hay Dockerfiles de **desarrollo** (hot-reload).
**Aporta:** backend con build multi-stage (imagen final mínima, `node dist/main`) y frontend servido con **nginx** sobre el build estático. Mucho menor tamaño y superficie.

### 🔴 Pipeline CI/CD · M
**Aporta:** GitHub Actions → lint + test + build + push de imágenes. Calidad automática en cada push.

### 🟡 Reverse proxy único · S
**Aporta:** nginx/Traefik enfrente sirviendo frontend y proxyando `/api` al backend (un solo origen, sin CORS, TLS centralizado).

### ⚪ Arranque automático de Colima · S
**Aporta:** `brew services start colima` para no correr `colima start` tras cada reinicio.

---

## Testing / Calidad

### 🔴 Pruebas automatizadas · L
**Hoy:** verificación manual (curl + click-through en preview).
**Aporta:** unit tests (services/guards), e2e del backend (`supertest`) y del frontend (componentes + flujo de auth). Cobertura mínima en CI.

### 🟡 Linters/formatters en CI · S
**Aporta:** ESLint + Prettier como gate de CI (ya configurables localmente).

---

## Datos / Modelo

### 🟡 Categorías como entidad propia · M
**Hoy:** `category` es un string libre en el producto.
**Aporta:** colección `categories` con relación, para gestionarlas y evitar inconsistencias de texto.

### 🟡 Búsqueda e índices · S
**Aporta:** índice de **texto** para `search` (hoy es regex, no escala), filtros por rango de precio/stock, índices compuestos.

### ⚪ Paginación por cursor · M
**Aporta:** para colecciones grandes, cursor-based en vez de `skip/limit` (que degrada en páginas altas).

### ⚪ Carga de imágenes de producto · M
**Aporta:** subida a almacenamiento de objetos (S3/MinIO) y URL en el producto.

---

_Última actualización: 2026-06-17._
