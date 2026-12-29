/**
 * Servicio global de notificaciones internas conectado a PostgreSQL (tabla 'notificaciones').
 * Crea notificaciones automáticas para los usuarios y garantiza que cada usuario
 * solo pueda leer, marcar o eliminar sus propias notificaciones (prevención IDOR).
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';

export interface NotificationItem {
  id: number;
  usuarioCorreo: string;
  tipo: 'adopcion' | 'apadrinamiento' | 'donacion' | 'contacto' | 'sistema';
  titulo: string;
  mensaje: string;
  leida: boolean;
  referenciaId?: number;
  fechaCreacion: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/notifications/notifications.service.ts
export class NotificationsService implements OnModuleInit {
  constructor(private readonly db: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS notificaciones (
        id SERIAL PRIMARY KEY,
        usuario_correo VARCHAR(150) NOT NULL,
        tipo VARCHAR(30) NOT NULL,
        titulo VARCHAR(200) NOT NULL,
        mensaje TEXT NOT NULL,
        leida BOOLEAN NOT NULL DEFAULT FALSE,
        referencia_id INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await this.db.query(
      'CREATE INDEX IF NOT EXISTS idx_notificaciones_correo ON notificaciones (usuario_correo)',
    );
  }

  async create(payload: {
    usuarioCorreo: string;
    tipo: NotificationItem['tipo'];
    titulo: string;
    mensaje: string;
    referenciaId?: number;
  }): Promise<void> {
    if (!payload.usuarioCorreo) return;
    await this.db.query(
      `INSERT INTO notificaciones (usuario_correo, tipo, titulo, mensaje, referencia_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        payload.usuarioCorreo.trim().toLowerCase(),
        payload.tipo,
        payload.titulo,
        payload.mensaje,
        payload.referenciaId ?? null,
      ],
    );
  }

  async findByEmail(email: string): Promise<NotificationItem[]> {
    const res = await this.db.query<NotificationItem>(
      `SELECT id, usuario_correo AS "usuarioCorreo", tipo, titulo, mensaje, leida,
              referencia_id AS "referenciaId", fecha_creacion::text AS "fechaCreacion"
       FROM notificaciones WHERE usuario_correo = $1 ORDER BY id DESC`,
      [email.trim().toLowerCase()],
    );
    return res.rows;
  }

  async markRead(id: number, email: string): Promise<void> {
    await this.db.query(
      'UPDATE notificaciones SET leida = true WHERE id = $1 AND usuario_correo = $2',
      [id, email.trim().toLowerCase()],
    );
  }

  async markAllRead(email: string): Promise<void> {
    await this.db.query(
      'UPDATE notificaciones SET leida = true WHERE usuario_correo = $1',
      [email.trim().toLowerCase()],
    );
  }

  async remove(id: number, email: string): Promise<void> {
    await this.db.query(
      'DELETE FROM notificaciones WHERE id = $1 AND usuario_correo = $2',
      [id, email.trim().toLowerCase()],
    );
  }
}
