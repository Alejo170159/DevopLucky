# Documentación Técnica de Desarrollo (TIC — IST Yavirac)

## 1. Stack Tecnológico
- **Frontend:** Angular 19+ (Standalone Components), TypeScript, Material Design 3 Expressive, Leaflet 1.9.4 + OpenStreetMap + Nominatim API, RxJS.
- **Backend:** NestJS 11, TypeScript, Node.js v24, driver `pg` (PostgreSQL).
- **Base de Datos:** PostgreSQL 18.1 (puerto `5434`, base `lucky_tesis`).

## 2. Tabla Completa de Endpoints REST
| Método | Ruta | Descripción | Rol requerido |
|---|---|---|---|
| GET | `/api/animals` | Lista el catálogo de animales | Público |
| GET | `/api/animals/:id` | Detalle de un animal | Público |
| POST | `/api/animals` | Crea un animal | Admin |
| PATCH | `/api/animals/:id` | Edita un animal | Admin |
| DELETE | `/api/animals/:id` | Elimina un animal | Admin |
| GET | `/api/adoptions` | Lista solicitudes de adopción | Admin |
| POST | `/api/adoptions` | Envía solicitud de adopción | Público |
| GET | `/api/donations` | Lista donaciones y apadrinamientos | Admin |
| POST | `/api/donations` | Registra donación/apadrinamiento (Transferencia/QR/PayPal) | Público |
| PATCH | `/api/donations/:id/status` | Aprueba o rechaza comprobante | Admin |
| POST | `/api/auth/login` | Inicia sesión (hash scrypt/bcrypt) | Público |
| POST | `/api/auth/register` | Registra usuario estándar | Público |
| GET | `/api/site-config` | Obtiene configuración CMS y secciones | Público |
| PATCH | `/api/site-config` | Actualiza configuración CMS en PostgreSQL | Admin (`AdminGuard`) |
| POST | `/api/site-config/upload` | Sube imagen única a `backend/uploads/` | Admin (`AdminGuard`) |
| GET | `/api/contact` | Lista mensajes de contacto | Admin |
| POST | `/api/contact` | Envía mensaje de contacto | Público |

## 3. Diccionario de Datos (PostgreSQL `lucky_tesis`)
- **`usuarios`**: `id` (PK, SERIAL), `nombre` (VARCHAR 120), `correo` (VARCHAR 150, UNIQUE), `password_hash` (VARCHAR 255), `telefono` (VARCHAR 20), `rol` (`'admin'|'usuario'`), `creado_en` (TIMESTAMP).
- **`animales`**: `id` (PK, SERIAL), `nombre` (VARCHAR 80), `especie` (VARCHAR 20), `raza` (VARCHAR 80), `edad` (VARCHAR 40), `tamano` (VARCHAR 20), `estado` (VARCHAR 30), `descripcion` (TEXT), `imagen_url` (TEXT), `creado_en` (TIMESTAMP).
- **`solicitudes_adopcion`**: `id` (PK, SERIAL), `animal_id` (FK -> `animales.id`), `usuario_id` (FK -> `usuarios.id`), `solicitante` (VARCHAR 120), `correo` (VARCHAR 150), `telefono` (VARCHAR 20), `estado` (VARCHAR 20), `fecha_solicitud` (DATE).
- **`donaciones_apadrinamientos`**: `id` (PK, SERIAL), `usuario_id` (FK), `animal_id` (FK), `donante` (VARCHAR 120), `correo` (VARCHAR 150), `monto` (NUMERIC 10,2), `tipo` (VARCHAR 20), `mensaje` (TEXT), `fecha_donacion` (DATE).
- **`publicaciones_blog`**: `id` (PK, SERIAL), `autor_id` (FK), `titulo` (VARCHAR 180), `resumen` (TEXT), `contenido` (TEXT), `categoria` (VARCHAR 20), `imagen_url` (TEXT), `fecha_publicacion` (DATE).
- **`mensajes_contacto`**: `id` (PK, SERIAL), `nombre` (VARCHAR 120), `correo` (VARCHAR 150), `asunto` (VARCHAR 150), `mensaje` (TEXT), `leido` (BOOLEAN), `fecha_envio` (DATE).
- **`configuracion_sitio`**: `id` (PK, INTEGER), `data` (JSONB con Hero, Historia, Planes, Anuncios, Blog, Contacto y Datos Bancarios/PayPal).

---

## 4. Arquitectura de 6 Capas (Para Defensa TIC)

```text
+-------------------------------------------------------------------+
| 1. Capa de Presentación (Frontend Angular + M3 Expressive)        |
|    frontend/src/app/pages/, shared/, core/                        |
+-------------------------------------------------------------------+
                                  | HTTPS / JSON
                                  v
+-------------------------------------------------------------------+
| 2. Capa de Controladores / API (NestJS Controllers)               |
|    backend/src/modules/*/*.controller.ts                          |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
| 3. Capa de Lógica de Negocio (NestJS Services)                    |
|    backend/src/modules/*/*.service.ts                             |
+-------------------------------------------------------------------+
                                  ^
                                  | (Transversal)
+-------------------------------------------------------------------+
| 4. Capa de Seguridad y Transversal (Guards, Filtros, Auditoría)   |
|    backend/src/common/guards/, filters/, utils/, services/        |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
| 5. Capa de Acceso a Datos (DatabaseService — SQL Parametrizado)   |
|    backend/src/config/database.service.ts                         |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
| 6. Capa de Persistencia (PostgreSQL 18.1 + backend/uploads/)      |
|    Tablas: usuarios, animales, solicitudes_adopcion,              |
|    donaciones_apadrinamientos, mensajes_contacto, notificaciones, |
|    configuracion_sitio, audit_logs                                |
+-------------------------------------------------------------------+
```

---

## 5. Metodología de Desarrollo: RUP (Rational Unified Process)
En mi proyecto apliqué la metodología **RUP** estructurada en sus **4 fases oficiales**, alineadas con la **Arquitectura de 6 Capas**:

1. **Fase de Inicio (Inception):** Definí el propósito de **Fundación Lucky Bienestar Animal**, los actores (`Visitante`, `Usuario Registrado`, `Administrador`), las reglas de negocio (adopción, apadrinamiento desde $10, donaciones, notificaciones internas sin SMTP y validación de cédula ecuatoriana) y los riesgos iniciales.
2. **Fase de Elaboración (Elaboration):** Diseñé la **Arquitectura de 6 Capas**, el modelo relacional en PostgreSQL (`usuarios`, `animales`, `solicitudes_adopcion`, `donaciones_apadrinamientos`, `mensajes_contacto`, `notificaciones`, `configuracion_sitio`, `audit_logs`) y los casos de uso críticos.
3. **Fase de Construcción (Construction):** Implementé de forma incremental el frontend M3 Expressive en Angular, la API REST en NestJS, el CMS en vivo, el Dashboard `/admin`, el centro de notificaciones en `/perfil`, la campana global y el blindaje OWASP/LOPDP con pruebas unitarias Jest (`npm test`).
4. **Fase de Transición (Transition):** Verifiqué la compilación completa (`ng build` y `nest build`), el despliegue unificado en `http://localhost:3000` y el checklist de seguridad para la defensa técnica en el IST Yavirac.

---

## 6. Almacenamiento Híbrido y Animaciones M3 Expressive
- **Almacenamiento Híbrido (`StorageService`):** Las imágenes se organizan en disco (`uploads/animales`, `uploads/perfiles`, `uploads/comprobantes`) guardando en PostgreSQL únicamente su ruta/URL, y los eventos de seguridad se registran en `logs/security.log`.
- **Animaciones M3 Expressive:** Micro-interacciones físicas (`cubic-bezier(0.34, 1.56, 0.64, 1)`) en campana, Sol/Luna, íconos de navegación y respeto a `prefers-reduced-motion`.


---

## Capa Antifraude y Anti-Duplicados de Comprobantes (Donaciones y Apadrinamientos)

En la capa de lógica de negocio (`DonationsService`) y persistencia (`PostgreSQL`) implementé un control estricto para evitar la reutilización de comprobantes bancarios:

1. **Unicidad en PostgreSQL:** Se añadieron las columnas `numero_comprobante`, `comprobante_hash` (`VARCHAR(64)`) y `estado_validacion_auto` en `donaciones_apadrinamientos` con índices `UNIQUE` parciales (`idx_donaciones_numero_comprobante_unique` e `idx_donaciones_comprobante_hash_unique`).
2. **Hash SHA-256 y Magic Bytes en memoria:** Antes de persistir, se validan los *magic bytes* reales (JPG, PNG, WEBP o PDF, entre 500 B y 5 MB) y se calcula el hash `SHA-256`. Si el hash o el número de referencia ya existen, el backend responde con **`409 Conflict`** (*"Este comprobante o número de referencia ya fue registrado anteriormente"*).
3. **Verificación visual en `/admin`:** Los registros válidos quedan en estado `Pendiente de verificación bancaria` con etiqueta `✅ Único / Sin duplicar` o `⚠️ Revisar monto/referencia` para aprobación rápida del administrador.
