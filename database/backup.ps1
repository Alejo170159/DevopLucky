# En este script de PowerShell realizo un respaldo automático de mi base de datos PostgreSQL
$fecha = Get-Date -Format "yyyyMMdd_HHmmss"
New-Item -ItemType Directory -Path "backups" -Force | Out-Null
$env:PGPASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "1701" }
pg_dump -h localhost -p 5434 -U postgres -d lucky_tesis -f "backups/lucky_tesis_$fecha.sql"
Write-Host "Respaldo guardado en backups/lucky_tesis_$fecha.sql"
