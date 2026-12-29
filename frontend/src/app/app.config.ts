/**
 * Configuración principal de la aplicación Angular (standalone).
 * Registra el enrutador (provideRouter), el cliente HTTP (provideHttpClient)
 * y el soporte de animaciones (provideAnimationsAsync) para transiciones fluidas.
 */
// Aquí importo ApplicationConfig y la detección de cambios optimizada por zonas
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
// Aquí importo provideRouter para habilitar el sistema de rutas SPA
import { provideRouter } from '@angular/router';
// Aquí importo provideHttpClient y withInterceptors para habilitar peticiones HTTP hacia NestJS con interceptores
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
// Aquí importo provideAnimationsAsync para habilitar animaciones de Angular sin bloquear el arranque
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
// Aquí importo el arreglo de rutas definido en app.routes.ts
import { routes } from './app.routes';

// Aquí exporto la configuración global que usa bootstrapApplication en main.ts
export const appConfig: ApplicationConfig = {
  // Aquí listo de proveedores globales disponibles en toda la aplicación
  providers: [
    // Optimiza la detección de cambios agrupando eventos del navegador
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Aquí registro las rutas de navegación de la aplicación
    provideRouter(routes),
    // Habilito HttpClient con el interceptor global de carga para mostrar progreso en peticiones lentas
    provideHttpClient(withInterceptors([loadingInterceptor])),
    // Aquí habilito el motor de animaciones de Angular de forma asíncrona
    provideAnimationsAsync(),
  // Cierre del arreglo de proveedores
  ],
// Cierre del objeto appConfig
};
