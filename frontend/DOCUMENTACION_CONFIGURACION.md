# Documentación de Configuración — Frontend (Angular)

Este documento explica el propósito de cada archivo de configuración, script y dependencia del proyecto **Frontend** en Angular (`frontend/`).

## 1. Archivos de configuración

- **`package.json`**: Define los scripts de Angular CLI (`start`, `build`, `test`) y las dependencias del framework.
- **`angular.json`**: Configura el workspace de Angular (rutas de `index.html`, `main.ts`, `styles.css`, `assets/`, presupuestos de tamaño y opciones de compilación).
- **`tsconfig.json` / `tsconfig.app.json` / `tsconfig.spec.json`**: Configuración estricta de TypeScript para la aplicación y pruebas unitarias.

## 2. Scripts disponibles en `package.json`

- `npm start` (`ng serve`): Levanta el servidor de desarrollo en `http://localhost:4200`.
- `npm run build` (`ng build`): Genera el paquete optimizado de producción en `dist/frontend/`.
- `npm test` (`ng test`): Ejecuta las pruebas unitarias con Karma/Jasmine.

## 3. Dependencias principales

- **`@angular/core`, `@angular/common`, `@angular/router`**: Núcleo de Angular, directivas comunes y sistema de enrutamiento SPA.
- **`@angular/forms`**: Soporte para formularios (`FormsModule` / `ngModel`).
- **`@angular/platform-browser` & `@angular/animations`**: Renderizado en navegador y soporte de animaciones (`provideAnimationsAsync`).
- **`rxjs`**: Manejo de flujos asíncronos (`Observable`) para las peticiones `HttpClient` hacia NestJS.
