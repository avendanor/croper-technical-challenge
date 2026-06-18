/**
 * Centralized, typed configuration.
 * Values are validated at bootstrap by `validationSchema` (Joi),
 * so by the time they are read here they are guaranteed to exist.
 */
export default () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  mongo: {
    // Database-per-context seam: each bounded context has its own connection
    // URI. Today both default to MONGO_URI (same instance); when a context is
    // extracted into its own service, point it at a separate DB/cluster.
    authUri: (process.env.MONGO_AUTH_URI ?? process.env.MONGO_URI) as string,
    catalogUri: (process.env.MONGO_CATALOG_URI ?? process.env.MONGO_URI) as string,
  },
  jwt: {
    secret: process.env.JWT_SECRET as string,
    expiresIn: process.env.JWT_EXPIRES_IN ?? '3600s',
  },
  seed: {
    // Enabled by default; set SEED_ON_STARTUP=false to disable (e.g. prod).
    enabled: process.env.SEED_ON_STARTUP !== 'false',
  },
});
