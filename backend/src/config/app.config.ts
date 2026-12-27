/**
 * Configuración centralizada de la aplicación NestJS.
 * Define parámetros globales como el puerto, prefijo de API y orígenes CORS permitidos.
 * Nota: No incluye conexión a base de datos en esta etapa (modo mock).
 */
export const APP_CONFIG = {
  apiPrefix: 'api',
  defaultPort: 3000,
  corsOrigins: ['http://localhost:4200', 'http://127.0.0.1:4200'],
};
