# Etapa 1: Aquí compilo mi frontend de Angular en una imagen Node 20 liviana
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Etapa 2: Aquí compilo mi backend de NestJS
FROM node:20-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build

# Etapa 3: Imagen final de producción ejecutándose con usuario no-root (node)
FROM node:20-alpine
WORKDIR /app/backend
# Copio las dependencias de producción y el código compilado de NestJS
COPY --from=backend-builder /app/backend/package*.json ./
RUN npm ci --omit=dev
COPY --from=backend-builder /app/backend/dist ./dist
# Copio el bundle compilado de Angular donde NestJS lo sirve como archivos estáticos
COPY --from=frontend-builder /app/frontend/dist/frontend/browser ../frontend/dist/frontend/browser
# Creo la carpeta uploads y asigno permisos al usuario no-root 'node'
RUN mkdir -p /app/backend/uploads && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
