/**
 * Capa de Presentación: Aquí defino las variables de entorno de desarrollo para mi frontend en Angular.
 * Configuro la URL relativa de la API y las credenciales de PayPal Sandbox.
 */
// Exporto el objeto de configuración de entorno accesible en toda mi aplicación
export const environment = {
  // Indico si la aplicación se ejecuta en modo producción (false en desarrollo)
  production: false,
  // Uso la ruta relativa '/api' para que funcione tanto en localhost como detrás de un túnel público
  apiUrl: '/api',
  // Aquí configuro mi Client ID de PayPal (Sandbox o Live)
  paypalClientId: 'TU_PAYPAL_CLIENT_ID_SANDBOX',
  // Aquí configuro mi enlace de PayPal.me
  paypalMeUrl: 'https://www.paypal.me/FundacionLucky',
// Cierro el objeto environment
};
