# Reporte de Pruebas y Métricas de Calidad (TIC — IST Yavirac)

## 1. Tabla de Pruebas Funcionales
| Módulo | Acción | Resultado Esperado | Resultado Obtenido | Estado |
|---|---|---|---|---|
| Autenticación | Login con rol `admin` (`victoralejandrofaicanpillajo42@gmail.com`) | Acceso a `/admin` y visibilidad de botones de edición | Acceso concedido y redirección a `/admin` | Aprobado |
| Seguridad | Acceso a `/admin` o `PATCH /api/site-config` sin rol `admin` | Bloqueo por `adminGuard` (Frontend) y `AdminGuard` (Backend) | Redirección a `/login` y HTTP `403 Forbidden` | Aprobado |
| Animales | Crear, listar y eliminar animal en PostgreSQL | Persistencia real tras recargar (`F5`) | Datos persistidos en tabla `animales` | Aprobado |
| Anuncios / Blog | Subir imagen única + fecha + hora + ubicación Quito | Guardado en `backend/uploads/` y `configuracion_sitio` | Imagen única y datos persistidos | Aprobado |
| Apadrinar / Donar | Selección de plan ($10+), QR, Transferencia y PayPal | Registro en `donations` con estado `"Pendiente de verificación"` | Registro creado y visible en `/admin` | Aprobado |

## 2. Métricas Reales de Calidad (`npm test -- --coverage`)
- **Suites ejecutadas:** `1 passed, 1 total` (`src/app.controller.spec.ts`)
- **Cobertura global observada:** `4.3%` Statements (`100%` en `app.controller.ts` y `app.service.ts`).
- **Endpoints REST verificados:** `17` endpoints activos bajo `/api`.
- **Compilación:** `nest build` y `ng build` finalizados con código de salida `0` (`0` errores).
