/**
 * Archivo de arranque (bootstrap) del frontend en Angular.
 * Inicia la aplicación montando AppComponent con la configuración global appConfig.
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Arranca la aplicación Angular y captura cualquier error de inicialización en consola
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
