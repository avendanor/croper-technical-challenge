# Registro de Decisiones de Arquitectura y Diseño (ADR)

> Este documento registra **todas** las decisiones técnicas y de diseño del proyecto,
> con su contexto, las opciones consideradas, la elección final y **por qué** fue
> mejor que las alternativas.
>
> **Se actualiza con cada nueva decisión.** Formato: ADR numerado y fechado.

## Índice

| # | Decisión | Área | Estado |
|---|----------|------|--------|
| [ADR-001](#adr-001--metodología-spec-driven-development-sdd) | Metodología SDD | Proceso | ✅ |
| [ADR-002](#adr-002--estructura-monorepo-con-carpetas-separadas) | Monorepo con carpetas separadas | Estructura | ✅ |
| [ADR-003](#adr-003--pnpm--node-22-lts-backend) | pnpm + Node 22 LTS (backend) | Backend | ✅ |
| [ADR-004](#adr-004--docker-para-desarrollo-con-hot-reload) | Docker dev con hot-reload | DevOps | ✅ |
| [ADR-005](#adr-005--healthcheck-de-mongo-autenticado--depends_on-service_healthy) | Healthcheck Mongo + depends_on | DevOps | ✅ |
| [ADR-006](#adr-006--volumen-anónimo-para-node_modules) | Volumen anónimo para node_modules | DevOps | ✅ |
| [ADR-007](#adr-007--persistencia-con-named-volume) | Persistencia con named volume | Datos | ✅ |
| [ADR-008](#adr-008--configuración-validada-con-joi-fail-fast) | Config validada con Joi (fail-fast) | Backend | ✅ |
| [ADR-009](#adr-009--bcryptjs-en-vez-de-bcrypt) | bcryptjs en vez de bcrypt | Backend | ✅ |
| [ADR-010](#adr-010--autenticación-jwt-con-passport-access-token) | JWT con Passport (access token) | Seguridad | ✅ |
| [ADR-011](#adr-011--protección-jwt-solo-en-escrituras) | Protección JWT solo en escrituras | Seguridad | ✅ |
| [ADR-012](#adr-012--rbac-adminuser) | RBAC admin/user | Seguridad | ✅ |
| [ADR-013](#adr-013--password-con-select-false) | password con `select: false` | Seguridad | ✅ |
| [ADR-014](#adr-014--rol-opcional-en-registerdto) | Rol opcional en RegisterDto | Seguridad | ✅ |
| [ADR-015](#adr-015--paginación-server-side-con-envelope-datameta) | Paginación server-side `{data, meta}` | Backend | ✅ |
| [ADR-016](#adr-016--validación-de-objectid-con-pipe) | Validación de ObjectId con Pipe | Backend | ✅ |
| [ADR-017](#adr-017--colima-en-vez-de-docker-desktop) | Colima en vez de Docker Desktop | DevOps | ✅ |
| [ADR-018](#adr-018--angular-20-standalone--signals) | Angular 20 standalone + signals | Frontend | ✅ |
| [ADR-019](#adr-019--state-management-ngrx-signalstore) | State: NgRx SignalStore | Frontend | ✅ |
| [ADR-020](#adr-020--ui-angular-material) | UI: Angular Material | Frontend | ✅ |
| [ADR-021](#adr-021--frontend-ejecutado-en-docker) | Frontend ejecutado en Docker | DevOps | ✅ |
| [ADR-022](#adr-022--token-en-localstorage-leído-por-el-interceptor) | Token en localStorage / interceptor | Frontend | ✅ |
| [ADR-023](#adr-023--seed-idempotente-al-arrancar) | Seed idempotente al arrancar | Datos | ✅ |
| [ADR-024](#adr-024--paleta-de-marca-agro-material-m3) | Paleta de marca agro (Material M3) | UI/UX | ✅ |
| [ADR-025](#adr-025--costuras-para-microservicios-modular-monolith) | Costuras para microservicios | Arquitectura | ✅ |
| [ADR-026](#adr-026--design-system-con-tokens-scss-y-listado-responsive) | Design system (tokens SCSS) + listado responsive | UI/UX | ✅ |
| [ADR-027](#adr-027--inputs-modernos--búsqueda-reactiva-con-debounce) | Inputs modernos + búsqueda reactiva (debounce) | UI/UX | ✅ |
| [ADR-028](#adr-028--componente-input-compartido--carpeta-shared) | Componente input compartido + carpeta shared | Frontend | ✅ |
| [ADR-029](#adr-029--estrategia-de-pruebas-jest--vitest) | Estrategia de pruebas (Jest + Vitest) | Testing | ✅ |
| [ADR-030](#adr-030--unificar-pnpm-en-todo-el-proyecto) | Unificar pnpm en todo el proyecto | DevOps | ✅ |
| [ADR-031](#adr-031--historial-de-movimientos-de-stock) | Historial de movimientos de stock | Backend | ✅ |

---

## ADR-001 — Metodología Spec-Driven Development (SDD)

**Contexto:** prueba técnica full-stack con varios ejercicios; se busca demostrar criterio, no solo código.

**Opciones:** (a) codear directo; (b) **SDD** (Specify → Plan → Tasks → Implement → Verify).

**Decisión:** SDD, cerrando decisiones con preguntas antes de implementar.

**Por qué:** evita retrabajo y deja explícito el *porqué* de cada elección (criterio evaluado en la prueba). Codear directo es más rápido al inicio pero acumula decisiones implícitas difíciles de justificar después.

---

## ADR-002 — Estructura monorepo con carpetas separadas

**Contexto:** backend NestJS + frontend Angular + Mongo, entrega única.

**Opciones:** (a) **monorepo `/backend` + `/frontend`**; (b) monorepo con Nx/pnpm workspaces; (c) dos repos separados.

**Decisión:** monorepo con carpetas independientes, cada una con su `package.json`.

**Por qué:** un solo `git clone` y un solo `docker compose up` para el evaluador. Nx añade tooling y curva de aprendizaje innecesaria para 2 apps. Dos repos complican la entrega y el `docker-compose` que orquesta ambos.

**Trade-off:** no se comparten dependencias entre apps (aceptable: stacks distintos).

---

## ADR-003 — pnpm + Node 22 LTS (backend)

**Opciones:** npm / **pnpm** / yarn; Node 20/22/24.

**Decisión:** pnpm 9 + Node 22 LTS.

**Por qué:** pnpm es más rápido y eficiente en disco (store con enlaces duros), ideal en contenedores. Node 22 es el LTS estable soportado por NestJS 10. Se instala vía **corepack** (incluido en Node), sin pasos extra.

**Trade-off:** quien corra el backend fuera de Docker necesita pnpm; mitigado porque el flujo principal es Docker.

---

## ADR-004 — Docker para desarrollo con hot-reload

**Opciones:** (a) correr local con Node/pnpm; (b) **contenedor de desarrollo**.

**Decisión:** `Dockerfile` de dev (`node:22-alpine`) que corre `nest start --watch`, con el código bind-mounteado.

**Por qué:** entorno reproducible (mismo Node/Mongo en cualquier máquina), evita "en mi máquina funciona". `--watch` + bind-mount = recarga en caliente. Alpine reduce el tamaño de imagen.

**Trade-off:** el file-watching sobre bind-mount en macOS puede ser poco fiable → se mitiga con `--poll` en el frontend.

---

## ADR-005 — Healthcheck de Mongo autenticado + `depends_on: service_healthy`

**Contexto:** el backend falla si arranca antes que Mongo.

**Opciones:** (a) `depends_on` simple (solo espera "started"); (b) **healthcheck + `condition: service_healthy`**; (c) script `wait-for-it` en el backend.

**Decisión:** healthcheck con `mongosh` **autenticado** (`db.adminCommand('ping')`) y `depends_on.condition: service_healthy`.

**Por qué:** `depends_on` simple solo garantiza que el contenedor *arrancó*, no que Mongo *acepta conexiones*. El ping **autenticado** evita un falso positivo cuando la auth está activa. Es nativo de Compose, sin scripts extra.

---

## ADR-006 — Volumen anónimo para `node_modules`

**Contexto:** el bind-mount `./backend:/usr/src/app` tapa el `node_modules` instalado en la imagen.

**Opciones:** (a) instalar deps en cada arranque; (b) **volumen anónimo en `/usr/src/app/node_modules`**.

**Decisión:** volumen anónimo que preserva el `node_modules` del contenedor por encima del bind-mount.

**Por qué:** mantiene el `node_modules` construido en la imagen sin que el host lo pise, y sin reinstalar en cada `up`. **Lección aprendida:** al cambiar dependencias hay que renovarlo (`--renew-anon-volumes`), documentado en el README.

---

## ADR-007 — Persistencia con named volume

**Decisión:** `mongo_data:/data/db` como named volume.

**Por qué:** los datos sobreviven a `restart`, `stop/start` y `down` (sin `-v`). Solo `down -v` los borra. Responde al requisito de "que al reiniciar no se recree la base".

---

## ADR-008 — Configuración validada con Joi (fail-fast)

**Opciones:** (a) leer `process.env` directo; (b) **`@nestjs/config` + validación Joi**.

**Decisión:** validar todas las variables al bootstrap; si falta `MONGO_URI`/`JWT_SECRET`, la app **no arranca**.

**Por qué:** fallar al inicio con un error claro es mucho mejor que un crash tardío en la primera query o, peor, un secreto vacío en producción. La URI de Mongo se ensambla en Compose desde partes seguras (`MONGO_USER`/`MONGO_PASSWORD`) y el backend solo lee `MONGO_URI`.

---

## ADR-009 — bcryptjs en vez de bcrypt

**Opciones:** (a) `bcrypt` (binding nativo); (b) **`bcryptjs`** (JS puro).

**Decisión:** bcryptjs.

**Por qué:** `bcrypt` requiere compilar binarios nativos; en `node:22-alpine` (musl) suele fallar sin `build-base`/`python3`. bcryptjs no compila nada → build de Docker fiable. La diferencia de rendimiento es irrelevante para el volumen de esta app.

---

## ADR-010 — Autenticación JWT con Passport (access token)

**Decisión:** `@nestjs/passport` + `passport-jwt`, solo **access token** (sin refresh).

**Por qué:** estándar en NestJS, integra limpio con guards. El refresh token no se pidió y añade complejidad (rotación, almacenamiento); se deja como mejora futura.

---

## ADR-011 — Protección JWT solo en escrituras

**Opciones:** (a) proteger **todos** los endpoints de products; (b) **solo escrituras** (POST/PATCH/DELETE), lecturas públicas.

**Decisión:** lecturas públicas, escrituras protegidas.

**Por qué:** modela un catálogo e-commerce real (cualquiera ve productos; solo usuarios autorizados los modifican) y aun así demuestra JWT funcionando. Es el mejor argumento de criterio técnico/trade-offs.

---

## ADR-012 — RBAC admin/user

**Opciones:** (a) solo autenticación; (b) **roles admin/user (RBAC)**.

**Decisión:** `RolesGuard` + decorador `@Roles(Role.Admin)`; solo admin escribe.

**Por qué:** demuestra autorización (no solo autenticación) con poco código, y se refleja en la UI (los botones de escritura solo aparecen para admin). El guard de roles corre **después** del JWT guard.

---

## ADR-013 — password con `select: false`

**Decisión:** el campo password no se devuelve por defecto; el login lo pide explícito con `.select('+password')`.

**Por qué:** defensa en profundidad — aunque se olvide excluirlo en una query, el hash nunca se filtra en respuestas.

---

## ADR-014 — Rol opcional en RegisterDto

**Decisión:** `RegisterDto.role` es opcional (default `user`), permitiendo registrar un admin.

**Por qué:** pragmatismo para la prueba — el evaluador necesita crear un admin para probar las escrituras. **Nota de seguridad documentada:** en producción el rol NO sería auto-asignable; se haría por seed o acción de un admin. Se prefiere ser explícito sobre el trade-off antes que ocultarlo.

---

## ADR-015 — Paginación server-side con envelope `{data, meta}`

**Decisión:** `GET /products?page=&limit=&category=&search=` devuelve `{ data, meta: { total, page, limit, totalPages } }`. Data y count se consultan en paralelo (`Promise.all`).

**Por qué:** la paginación en servidor escala (no trae toda la colección). El envelope con metadata le da al frontend lo necesario para el paginador sin cálculos extra.

---

## ADR-016 — Validación de ObjectId con Pipe

**Decisión:** `ParseObjectIdPipe` valida el `:id` antes de tocar la BD.

**Por qué:** un id malformado devuelve un `400` limpio en vez de un `CastError` 500 de Mongoose. Mejor DX y mensajes de error consistentes.

---

## ADR-017 — Colima en vez de Docker Desktop

**Contexto:** la Mac (M1 Max) no tenía Docker.

**Opciones:** (a) Docker Desktop; (b) **Colima** + docker CLI.

**Decisión:** Colima vía Homebrew.

**Por qué:** open source, sin licencia de pago (Docker Desktop la requiere en empresas grandes), menos RAM, 100% CLI — ideal para Apple Silicon y para este flujo. Compose se habilita como plugin (`cliPluginsExtraDirs`).

**Trade-off:** sin GUI y hay que recordar `colima start` tras reiniciar el Mac.

---

## ADR-018 — Angular 20 standalone + signals

**Decisión:** componentes **standalone** (sin NgModules), control flow nuevo (`@if`/`@for`), signals.

**Por qué:** es el idiom moderno y recomendado de Angular 20; menos boilerplate, lazy-loading directo por ruta con `loadComponent`.

---

## ADR-019 — State Management: NgRx SignalStore

**Opciones:** (a) signals + services; (b) **NgRx SignalStore** (`@ngrx/signals`); (c) NgRx clásico (Store/Effects).

**Decisión:** NgRx SignalStore.

**Por qué:** punto medio óptimo — demuestra conocimiento de NgRx (esperado por muchos evaluadores) pero **sin** el boilerplate de actions/reducers/effects del NgRx clásico, que sería excesivo para un CRUD. Encaja naturalmente con signals de Angular 20. `AuthStore` y `ProductsStore` exponen `loading`/`error` como estado.

---

## ADR-020 — UI: Angular Material

**Opciones:** (a) **Angular Material**; (b) TailwindCSS.

**Decisión:** Angular Material.

**Por qué:** trae listos y accesibles justo los componentes requeridos: `MatTable` + `MatPaginator` (tabla con paginación), `MatDialog` (modal crear/editar y confirmación), `MatSnackBar` (mensajes amigables). Con Tailwind habría que construir todo eso a mano. Menos código, más robustez.

**Trade-off:** look más "Material"; se mitiga con tema de marca personalizado (ver ADR-024).

---

## ADR-021 — Frontend ejecutado en Docker

**Contexto:** el Node local es 25.x, no soportado oficialmente por Angular 20.

**Decisión:** correr el frontend en contenedor `node:22-alpine` (`ng serve --host 0.0.0.0 --poll`).

**Por qué:** entorno consistente y compatible sin tocar el Node del host. `--poll` resuelve el file-watching sobre bind-mount en macOS. `ng serve` sigue funcionando igual para quien tenga Node 22 local. El navegador corre en el host, por eso `apiUrl=http://localhost:3000` sirve en ambos casos.

---

## ADR-022 — Token en localStorage leído por el interceptor

**Opciones:** (a) interceptor inyecta el store para leer el token; (b) **interceptor lee `localStorage` directo**.

**Decisión:** la fuente de verdad del token es `localStorage`; el interceptor lo lee de ahí, con las keys centralizadas en `constants.ts`.

**Por qué:** evita acoplamiento/ciclos store↔interceptor y sobrevive a recargas de página. El interceptor agrega `Authorization: Bearer` y traduce 401/403 a mensajes amigables (401 limpia sesión y redirige a login).

---

## ADR-023 — Seed idempotente al arrancar

**Opciones:** (a) scripts en `docker-entrypoint-initdb.d` de Mongo; (b) **seeder en NestJS `OnApplicationBootstrap`**.

**Decisión:** seeder idempotente en la app (productos solo si la colección está vacía; usuarios solo si no existen por email). Controlado por `SEED_ON_STARTUP`.

**Por qué:** reutiliza los modelos, validaciones y el hashing bcrypt de la app (los scripts de Mongo insertarían en crudo, sin hash). **Idempotente + named volume** = los reinicios no duplican datos, pero una BD nueva (`down -v`) se repuebla sola. Se siembra un admin y un usuario no-admin para probar el RBAC.

---

## ADR-024 — Paleta de marca agro (Material M3)

**Contexto:** revisión UX/UI; el login se veía genérico (azul Material, tarjeta "flotando", CTA deshabilitado).

**Opciones:** (a) mantener azul por defecto; (b) **paleta agro (verdes/tierra)**; (c) minimal neutro.

**Decisión:** tema **Material M3** personalizado con `mat.theme()` — verde primario + naranja/tierra (tertiary).

**Por qué:** da identidad coherente con el dominio agropecuario. Se acompañó de mejoras de usabilidad en auth: CTA siempre activo (valida al enviar), inputs `outline` con iconos, mostrar/ocultar contraseña, `autocomplete`, branding (logo + tagline), botón de credenciales demo y anclaje superior en móvil para eliminar la sensación de tarjeta flotando.

**Trade-off:** el tema es global, así que el restyle afecta también a la página de productos (efecto deseado en este caso).

---

## ADR-025 — Costuras para microservicios (modular monolith)

**Contexto:** se evaluó si la arquitectura permitía extraer microservicios "fácil".
Diagnóstico: era un *modular monolith* con 3 acoplamientos que lo dificultaban —
(1) verificación JWT acoplada a `AuthModule` por un efecto global de Passport;
(2) **base de datos compartida** (una sola conexión); (3) seeder cruzando dominios.

**Opciones:** (a) dejarlo como estaba; (b) **costuras modulares** (sin convertir a
microservicios); (c) refactor hexagonal completo (puertos/adaptadores).

**Decisión:** (b) costuras modulares, manteniendo un único deployable:
- **`SecurityModule`** reutilizable: registra la estrategia JWT (verificación
  *stateless*, sin tocar la BD de usuarios) y exporta `JwtService`. `AuthModule`
  y `ProductsModule` lo **importan explícitamente** → se elimina el efecto global
  oculto y cada módulo puede llevarse su verificación al extraerse.
- **Database-per-context**: dos conexiones Mongoose **nombradas** (`auth`,
  `catalog`), cada una con su URI (`MONGO_AUTH_URI` / `MONGO_CATALOG_URI`) que
  hoy caen por defecto a `MONGO_URI`. Los modelos se inyectan con su conexión
  (`@InjectModel(X, 'catalog')`). Para separar las BD, solo se cambia la URI.
- **Seeding por dominio**: se eliminó el `SeedModule` cross-domain; ahora
  `UsersSeedService` (auth) y `ProductsSeedService` (catalog) viven en su contexto.
- `health` ahora hace ping a ambas conexiones por separado.

**Por qué:** ataca el problema más difícil de una migración a microservicios —la
**propiedad de los datos** (database-per-service)— dejando el seam ya hecho, y
descentraliza la autorización (cada servicio verifica el token con el secreto
compartido, sin llamar al servicio de auth). No se hizo el hexagonal completo
porque su costo/riesgo excede el alcance de la prueba (ver `MEJORAS_FUTURAS.md`).

**Trade-off:** dos conexiones a la misma instancia hoy (overhead mínimo); el código
de datos queda explícito sobre a qué contexto pertenece cada modelo.

---

## ADR-026 — Design system con tokens SCSS y listado responsive

**Contexto:** se pidió adoptar la paleta de **croper.com** (referente agro), con SCSS
de variables reutilizables, mixins, mobile-first; y resolver que la tabla "flotaba"
pequeña en pantallas grandes.

**Opciones (paleta/sistema):** (a) colores hardcodeados por componente; (b) solo el
tema de Material; (c) **capa de design tokens** (CSS custom properties) + mixins SCSS.

**Opciones (listado, ver pregunta SDD):** tabla siempre / grid de tarjetas siempre /
**híbrido** (tarjetas en móvil, tabla full-width en desktop).

**Decisión:**
- **Design tokens** en `src/styles/_tokens.scss` (colores croper, espaciado, radios,
  sombras, layout) como CSS custom properties → `var(--color-primary)` en todo el
  proyecto. **Mixins** en `_mixins.scss` (`respond-to`, `container`, `card`,
  `line-clamp`). El **tema Material** se alinea sobreescribiendo `--mat-sys-*` con
  los tokens de marca. Se habilitó `inlineStyleLanguage: scss` + `includePaths` para
  usar los mixins también en estilos inline de componentes.
- **Listado híbrido**: en móvil, tarjetas táctiles; en desktop, tabla full-width
  enriquecida (thumbnail por categoría, descripción, chip de stock con color,
  precio `COP $` formato `es-CO`). Cambio por `BreakpointObserver` + signal.
- Extras de UX: paginador en español (`MatPaginatorIntl`), `LOCALE_ID=es-CO`,
  barra superior adaptable (oculta email/label en móvil).

**Por qué:** un único punto de cambio de marca y consistencia garantizada; mobile-first
real con mixins legibles. El híbrido **cumple el requisito "tabla con paginación"** de
la prueba, **arregla el flotado** (la tabla llena el contenedor y se ve intencional) y
da mejor UX táctil en móvil. Hardcodear colores o depender solo del tema de Material
no habría dado tokens reutilizables fuera de los componentes de Material.

**Trade-off:** se renderiza tabla o tarjetas según breakpoint (no ambas a la vez), a
costa de mantener dos plantillas del mismo dato.

---

## ADR-027 — Inputs modernos + búsqueda reactiva con debounce

**Contexto:** los inputs *outline* de Material se sentían anticuados; y la búsqueda
requería pulsar un botón.

**Opciones (estilo input):** A relleno suave / **B outline redondeado** / C subrayado
minimal (se mostró comparación visual antes de decidir).
**Opciones (búsqueda):** botón "Buscar" / **reactiva en cada tecla con debounce**.

**Decisión:**
- **Estilo B** aplicado a los **formularios** (login, registro, diálogo)
  sobreescribiendo los tokens MDC del campo outlined (`--mdc-outlined-text-field-*`):
  radio 12px, bordes finos, **foco verde + halo** suave. Mantienen su label flotante
  (apropiado en formularios con varios campos).
- **Buscador**: input **propio** (no `mat-form-field`), con **placeholder** en vez de
  label flotante — así se evita el "notch" del outline de Material que se veía
  anticuado. Caja redondeada + foco verde con halo parejo via `:focus-within`.
- **Búsqueda reactiva**: `FormControl` + `valueChanges` con
  `debounceTime(300)` + `distinctUntilChanged()` + `takeUntilDestroyed()`. Se quitó
  el botón "Buscar" y se añadió un botón **×** para limpiar.

**Por qué:** la opción B moderniza el look **sin perder** labels, errores ni
accesibilidad de Material, y de bajo riesgo (solo tokens CSS, no se reescriben
componentes). El debounce de 300ms evita **una petición por tecla** (protege la red y
el backend), y `distinctUntilChanged` evita repetir la misma consulta. Va de la mano
con el rate-limiting pendiente del backend (ver `MEJORAS_FUTURAS.md`).

**Trade-off:** hay un retardo perceptible de 300ms antes de filtrar (deliberado, es el
estándar de la industria para búsquedas as-you-type).

---

## ADR-028 — Componente input compartido + carpeta `shared`

**Contexto:** tras modernizar el buscador, los formularios (login, registro, diálogo)
seguían con el `mat-form-field` de label flotante (look anticuado) e inconsistentes
entre sí. Además había un pequeño **scroll horizontal en móvil**.

**Opciones:** (a) estilar cada `mat-form-field` por separado; (b) **componente input
compartido** reutilizable.

**Decisión:**
- **`app-text-field`** en `src/app/shared/components/` — un `ControlValueAccessor`
  que funciona con `formControlName`/`[formControl]`, con el estilo de marca (clase
  global `.ui-field`: caja redondeada, placeholder en vez de label flotante, foco
  verde + halo), toggle de contraseña, soporte multilínea/número y **mensajes de
  validación derivados automáticamente** del control. Usado en login, registro y
  diálogo de producto; el buscador comparte las mismas clases `.ui-field`.
- Se inaugura la carpeta **`shared/components`** para componentes reutilizables.
- **Reset `box-sizing: border-box`** global → corrige el overflow horizontal (un
  `width:100%` + padding desbordaba ~32px). Verificado: overflow 0 en 375px.

**Por qué:** un único lugar define el aspecto y comportamiento de los inputs →
consistencia garantizada y DRY (cambiar el estilo una vez aplica a toda la app). El
`ControlValueAccessor` mantiene la integración nativa con Reactive Forms (validación,
estados) sin acoplar la lógica al estilo. Estilar cada form-field por separado habría
duplicado código y vuelto a divergir.

**Trade-off:** mantener un componente propio en lugar de usar el de Material; a cambio,
control total del aspecto y reutilización en toda la app.

---

## ADR-029 — Estrategia de pruebas (Jest + Vitest)

**Contexto:** se pidieron pruebas **unitarias e integración** (sin e2e) en todo el proyecto.

**Definiciones adoptadas:** unitarias = clase aislada con mocks; integración = varias
piezas juntas con dependencias reales (Mongoose en memoria / componente + template),
**sin** HTTP supertest ni navegador real.

**Opciones (backend):** Jest (default NestJS) — sin alternativa real.
**Opciones (frontend):** Jest / **Vitest** / Karma+Jasmine (elegido **Vitest** por el usuario).

**Decisión:**
- **Backend — Jest + `mongodb-memory-server`.** Unitarias: `ParseObjectIdPipe`,
  `RolesGuard`, `JwtStrategy`, `AuthService` (mocks). Integración: `ProductsService` y
  `AuthService` contra **Mongoose real en memoria** (CRUD, paginación, filtros, hashing,
  conflictos). 22 pruebas.
- **Frontend — Vitest + AnalogJS (`@analogjs/vite-plugin-angular`) en jsdom.** Unitarias:
  stores (`AuthStore`, `ProductsStore`), `authGuard`, `authInterceptor`, helpers,
  `TextField` (CVA). Integración: componente `Login` (form + hijos + store). 26 pruebas.

**Por qué:** `mongodb-memory-server` da integración real sin depender de un Mongo externo
en la prueba (portátil). Vitest es headless (jsdom) → rápido y fácil en Docker/CI; el
plugin de Analog compila los templates de Angular, evitando el navegador (Karma/Chrome).
El test-setup usa `@angular/platform-browser/testing` (no el `-dynamic`, removido en
Angular 20).

**Trade-offs:** `mongodb-memory-server` requiere **glibc** (no Alpine) y en ARM hay que
forzar `MONGOMS_DISTRO=ubuntu-22.04`; la integración Vitest+Angular es config algo más
nueva que Karma, pero mucho más liviana.

---

## ADR-030 — Unificar pnpm en todo el proyecto

**Contexto:** se detectó una **inconsistencia**: el backend usaba pnpm (decisión
deliberada, [ADR-003](#adr-003--pnpm--node-22-lts-backend)) pero el frontend había
quedado en npm (por el default del tooling de Angular, no por decisión). No hay
bloqueo técnico para usar el mismo gestor en ambos.

**Opciones:** (a) **pnpm en ambos**; (b) npm en ambos (revertir ADR-003); (c) dejar
cada app con lo idiomático de su stack.

**Decisión:** migrar el frontend a **pnpm** (corepack), alineando con el backend.
- `Dockerfile` del frontend: `corepack enable` + `pnpm install`; `pnpm-lock.yaml`
  reemplaza a `package-lock.json`; `packageManager: pnpm@9` en `package.json`.
- Detalle: con pnpm los args van directo tras el script (`pnpm start --host ...`),
  sin el separador `--` que npm requería (eso rompía `ng serve`).

**Por qué:** consistencia — un solo gestor, un formato de lockfile y un mismo modelo
mental; el evaluador no necesita npm y pnpm. Angular 20 + Vitest/AnalogJS funcionan con
pnpm **sin** hoisting (`node-linker` por defecto). Verificado: 26/26 pruebas y `ng serve`
en Docker corriendo con pnpm.

**Trade-off:** pnpm se habilita vía corepack; quien trabaje el frontend necesita pnpm
(igual que ya ocurría con el backend).

---

## ADR-031 — Historial de movimientos de stock

**Contexto:** se pidió un historial que registre cada cambio de stock ("Usuario X
aumentó 50 unidades de Fertilizante"), una vista de detalle de producto y navegación
entre inventario e historial.

**Decisión:**
- Nuevo módulo `movements` dentro del **mismo bounded context `catalog`** (el stock es
  parte del catálogo), con su propia colección. `Movement` guarda producto, snapshot del
  nombre, usuario (del JWT), tipo (creacion/ajuste/eliminacion), delta con signo y stock
  anterior/nuevo.
- `ProductsService` registra un movimiento en cada **create / update (si cambia el stock)
  / delete**; el usuario sale del token. El seed también siembra los movimientos iniciales.
- `GET /movements` protegido por JWT, paginado y con filtro `productId` (para el historial
  de un producto en su página de detalle).
- Frontend: página de detalle `/products/:id` (se navega al hacer clic en el nombre o la
  tarjeta), página `/movements`, navbar Inventario/Movimientos, y registro inmutable.

**Por qué:** mantener el historial en el contexto del catálogo evita una llamada entre
servicios por cada escritura; el snapshot del nombre permite mostrar el historial aunque
el producto se elimine. Es un **audit trail** simple (registro append-only).

**Trade-off:** `ProductsService` ahora depende de `MovementsService` (acoplamiento dentro
del mismo contexto, aceptable). Detalle de implementación: el campo `product` debe usar
`Schema.Types.ObjectId` (no el constructor BSON) para que Mongoose castee el filtro.

---

_Última actualización: 2026-06-18._
