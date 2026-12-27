# Documentación de Configuración — Backend (NestJS)

Este documento explica el propósito de cada archivo de configuración, script y dependencia del proyecto **Backend** en NestJS (`backend/`).

## 1. Archivos de configuración

- **`package.json`**: Define el nombre del proyecto, versión, scripts de ejecución (`start`, `start:dev`, `build`, `test`) y las dependencias de producción y desarrollo.
- **`tsconfig.json`**: Configuración principal de TypeScript (destino `ES2023`, decoradores experimentales, `emitDecoratorMetadata` para inyección de dependencias de NestJS).
- **`tsconfig.build.json`**: Extiende `tsconfig.json` excluyendo archivos de prueba (`spec.ts`, `test/`) al compilar para producción.
- **`nest-cli.json`**: Configuración del CLI de NestJS (directorio fuente `src/`).
- **`eslint.config.mjs` / `.prettierrc`**: Reglas de estilo de código y formateo automático.

## 2. Scripts disponibles en `package.json`

- `npm run start:dev`: Levanta el servidor en modo desarrollo con recarga automática (`--watch`) en `http://localhost:3000/api`.
- `npm run build`: Compila el código TypeScript en la carpeta `dist/`.
- `npm run start:prod`: Ejecuta la versión compilada (`node dist/main`).
- `npm run test`: Ejecuta las pruebas unitarias con Jest.

## 3. Dependencias principales

- **`@nestjs/common` / `@nestjs/core` / `@nestjs/platform-express`**: Núcleo del framework NestJS sobre Express para construir la API REST modular.
- **`reflect-metadata` / `rxjs`**: Soporte para decoradores, inyección de dependencias y programación reactiva.
