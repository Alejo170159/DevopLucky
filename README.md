# Fundación Lucky Bienestar Animal — TIC (IST Yavirac)

## 1. Descripción del Sistema
Plataforma web integral para la gestión de rescate, adopción, apadrinamiento, donaciones, anuncios y blog de **Fundación Lucky Bienestar Animal**, desarrollada con arquitectura desacoplada **Angular + NestJS + PostgreSQL** y diseño **Material Design 3 Expressive**.

## 2. Stack Tecnológico
- **Frontend:** Angular (Standalone), TypeScript, Material Design 3 Expressive, Leaflet + OpenStreetMap.
- **Backend:** NestJS, TypeScript, Node.js v24, driver `pg`.
- **Base de Datos:** PostgreSQL 18.1 (puerto `5434`).

## 3. Instalación y Ejecución
1. Configurar variables de entorno copiando `backend/.env.example` a `backend/.env`.
2. Ejecutar el script SQL `database/schema_y_seed.sql` en PostgreSQL (`lucky_tesis`).
3. Levantar Backend: `cd backend && npm install && npm run start:dev` (`http://localhost:3000/api`).
4. Levantar Frontend: `cd frontend && npm install && npm start` (`http://localhost:4200`).

## 4. Usuarios de Prueba
- **Administrador:** `victoralejandrofaicanpillajo42@gmail.com` / `Nani1701` (rol `admin`).
- **Usuario estándar:** cualquier otro correo en `/login` (rol `usuario`).

## 5. Declaración de Código de Terceros
- **Angular** (MIT), **NestJS** (MIT), **pg** (MIT), **Leaflet** (BSD-2-Clause), **OpenStreetMap & Nominatim** (ODbL), **PayPal.me / SDK** (servicios externos configurables en `environment.ts`).

## 6. Arquitectura de 6 Capas
1. **Presentación:** `frontend/src/app/` (Angular Standalone + M3 Expressive).
2. **Controladores / API:** `backend/src/modules/*/*.controller.ts`.
3. **Lógica de Negocio:** `backend/src/modules/*/*.service.ts` (reglas, cédula Módulo 10, notificaciones).
4. **Seguridad y Transversal:** `backend/src/common/` (`AdminGuard`, `AllExceptionsFilter`, `AuditService`, `isValidEcuadorianCedula`).
5. **Acceso a Datos:** `backend/src/config/database.service.ts` (pool `pg` con consultas parametrizadas `$1, $2...`).
6. **Persistencia:** PostgreSQL `lucky_tesis` (puerto `5434`) + `backend/uploads/`.

## 7. Metodología RUP (Rational Unified Process)
- **Inicio:** Alcance, actores (`Visitante`, `Usuario`, `Admin`) y reglas de negocio.
- **Elaboración:** Arquitectura de 6 Capas, modelo PostgreSQL y casos de uso críticos.
- **Construcción:** Desarrollo incremental Angular + NestJS, seguridad OWASP/LOPDP y pruebas Jest (`npm test`).
- **Transición:** Compilación (`ng build` / `nest build`) y despliegue unificado en `http://localhost:3000`.
