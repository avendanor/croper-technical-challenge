# Uso de Inteligencia Artificial

Documento exigido por la prueba: herramienta(s), prompts relevantes y cómo se
validó/ajustó el resultado.

## Herramienta(s) utilizada(s)

- **Claude (Anthropic)** mediante Claude Code, asistiendo el desarrollo bajo la
  metodología **SDD (Spec-Driven Development)**.

## Prompt relevante (setup inicial)

> Actúa como un Arquitecto de Software Full Stack senior. Sigue el proceso de
> SDD (Spec Driven Development), etapa por etapa, haciéndome las preguntas
> necesarias. Crea la estructura inicial del proyecto y la configuración de
> Docker para un Backend en NestJS, un Frontend en Angular 20 y MongoDB.
> Genera un `docker-compose.yml` robusto que levante MongoDB (credenciales
> seguras por variables de entorno) y el Backend. El backend debe esperar a que
> MongoDB esté listo (`depends_on` con `condition: service_healthy`).
> Provee también el Dockerfile de NestJS enfocado en desarrollo (hot-reload).

## Cómo se validó / ajustó el resultado

1. **Etapa de Spec primero**: antes de generar código se cerraron decisiones
   (monorepo vs repos separados, gestor de paquetes, alcance). No se aceptó la
   primera salida sin definir el alcance.
2. **Verificación del entorno**: se confirmó que la herramienta no asumiera
   tooling inexistente (pnpm/nest/docker no estaban instalados localmente), por
   lo que el proyecto se generó autocontenido para construirse dentro de Docker.
3. **Decisiones de seguridad revisadas manualmente**:
   - Credenciales solo por env, `.env` en `.gitignore`.
   - Validación Joi *fail-fast* de las variables.
   - Healthcheck de Mongo **autenticado** (no un ping anónimo).
4. **Patrón de volúmenes**: se ajustó para usar un volumen anónimo en
   `node_modules` y evitar que el bind-mount del código tape las dependencias
   instaladas en el contenedor (error común que rompe el hot-reload).
5. **Pendiente de validación en runtime**: al no haber Docker en la máquina de
   generación, el `docker compose up` se ejecutará y verificará en la máquina de
   entrega.

> Nota: todo el código fue revisado y comprendido; la IA aceleró el scaffolding,
> pero las decisiones de arquitectura y seguridad fueron validadas por el autor.
