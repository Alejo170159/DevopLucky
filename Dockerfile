# Etapa 1: Aquí compilo mi frontend de Angular en una imagen Node 20 liviana
FROM node:20-alpine AS frontend-builder
# Establezco el directorio de trabajo para compilar Angular
WORKDIR /app/frontend
# Copio primero los archivos package.json para aprovechar la caché de capas de Docker
COPY frontend/package*.json ./
# Instalo las dependencias exactas del frontend de forma reproducible
RUN npm ci
# Copio el resto del código fuente del frontend
COPY frontend/ ./
# Compilo el frontend de Angular en modo producción
RUN npm run build

# Etapa 2: Aquí compilo mi backend de NestJS
FROM node:20-alpine AS backend-builder
# Establezco el directorio de trabajo para compilar NestJS
WORKDIR /app/backend
# Copio los archivos package.json del backend
COPY backend/package*.json ./
# Instalo las dependencias exactas del backend
RUN npm ci
# Copio el resto del código fuente del backend
COPY backend/ ./
# Compilo el backend de NestJS a JavaScript en dist/
RUN npm run build

# Etapa 3: Imagen final de producción ejecutándose con usuario no-root (node)
FROM node:20-alpine
# Establezco el directorio de trabajo final de la aplicación
WORKDIR /app/backend
# Copio los archivos package.json para instalar únicamente dependencias de producción
COPY --from=backend-builder /app/backend/package*.json ./
# Instalo solo dependencias de producción para reducir el tamaño y la superficie de ataque
RUN npm ci --omit=dev
# Copio el código compilado de NestJS desde la etapa backend-builder
COPY --from=backend-builder /app/backend/dist ./dist
# Copio el bundle compilado de Angular donde NestJS lo sirve como archivos estáticos
COPY --from=frontend-builder /app/frontend/dist/frontend/browser ../frontend/dist/frontend/browser
# Creo la carpeta uploads y asigno permisos al usuario no-root 'node'
RUN mkdir -p /app/backend/uploads && chown -R node:node /app
# Cambio al usuario sin privilegios 'node' por seguridad (OWASP)
USER node
# Expongo el puerto 3000 donde escucha mi servidor unificado
EXPOSE 3000
# Arranco el servidor NestJS en producción
CMD ["node", "dist/main"]
