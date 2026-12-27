#!/usr/bin/env bash
# En este script Bash realizo un respaldo automático de mi base de datos PostgreSQL
FECHA=$(date +"%Y%m%d_%H%M%S")
mkdir -p backups
PGPASSWORD="${DB_PASSWORD:-1701}" pg_dump -h "${DB_HOST:-localhost}" -p "${DB_PORT:-5434}" -U "${DB_USER:-postgres}" -d "${DB_NAME:-lucky_tesis}" > "backups/lucky_tesis_${FECHA}.sql"
echo "Respaldo guardado en backups/lucky_tesis_${FECHA}.sql"
