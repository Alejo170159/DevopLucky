/**
 * Capa de Seguridad y Transversal: En este servicio de auditoría registro cada acción
 * crítica realizada por mí como administrador en PostgreSQL (tabla 'audit_logs').
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';

@Injectable()
// Aquí defino la clase principal de backend/src/common/services/audit.service.ts
export class AuditService implements OnModuleInit {
  constructor(private readonly db: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    // Creo automáticamente la tabla audit_logs si aún no existe en PostgreSQL
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        actor_correo VARCHAR(150) NOT NULL,
        accion VARCHAR(80) NOT NULL,
        entidad VARCHAR(60) NOT NULL,
        entidad_id INTEGER,
        detalle TEXT,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async log(
    actorCorreo: string,
    accion: string,
    entidad: string,
    entidadId?: number,
    detalle?: string,
  ): Promise<void> {
    // Uso consultas parametrizadas ($1, $2...) para guardar el registro sin riesgo de inyección SQL
    await this.db.query(
      'INSERT INTO audit_logs (actor_correo, accion, entidad, entidad_id, detalle) VALUES ($1, $2, $3, $4, $5)',
      [actorCorreo, accion, entidad, entidadId ?? null, detalle ?? null],
    );
  }

  /** Aquí obtengo los últimos 50 registros de auditoría para mostrarlos en el panel Admin. */
  async findAll(): Promise<Record<string, unknown>[]> {
    const res = await this.db.query(
      'SELECT id, actor_correo AS "actorCorreo", accion, entidad, entidad_id AS "entidadId", detalle, fecha::text FROM audit_logs ORDER BY id DESC LIMIT 50',
    );
    return res.rows;
  }
}
