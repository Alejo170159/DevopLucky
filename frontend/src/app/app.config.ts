/**
 * Configuración principal de la aplicación Angular (standalone).
 * Registra el enrutador (provideRouter), el cliente HTTP (provideHttpClient)
 * y el soporte de animaciones (provideAnimationsAsync) para transiciones fluidas.
 */
// Importa ApplicationConfig y la detección de cambios optimizada por zonas
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
// Importa provideRouter para habilitar el sistema de rutas SPA
import { provideRouter } from '@angular/router';
// Importa provideHttpClient para habilitar peticiones HTTP hacia NestJS
import { provideHttpClient } from '@angular/common/http';
// Importa provideAnimationsAsync para habilitar animaciones de Angular sin bloquear el arranque
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
// Importa el arreglo de rutas definido en app.routes.ts
import { routes } from './app.routes';

// Exporta la configuración global que usa bootstrapApplication en main.ts
export const appConfig: ApplicationConfig = {
  // Lista de proveedores globales disponibles en toda la aplicación
  providers: [
    // Optimiza la detección de cambios agrupando eventos del navegador
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Registra las rutas de navegación de la aplicación
    provideRouter(routes),
    // Habilita HttpClient para consumir la API REST de NestJS
    provideHttpClient(),
    // Habilita el motor de animaciones de Angular de forma asíncrona
    provideAnimationsAsync(),
  // Cierre del arreglo de proveedores
  ],
// Cierre del objeto appConfig
};
