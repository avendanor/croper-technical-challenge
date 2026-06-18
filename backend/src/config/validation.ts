import * as Joi from 'joi';

/**
 * Fail-fast environment validation.
 * If a required variable is missing or malformed the app refuses to start,
 * which is far safer than crashing later at the first DB query.
 */
export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  MONGO_URI: Joi.string()
    .uri({ scheme: ['mongodb', 'mongodb+srv'] })
    .required(),
  // Not used yet by Ejercicio 1's auth, but validated so the contract is explicit.
  JWT_SECRET: Joi.string().min(8).required(),
  JWT_EXPIRES_IN: Joi.string().default('3600s'),
});
