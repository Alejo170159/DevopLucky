/**
 * Servicio de mensajes de contacto conectado a PostgreSQL (tabla 'mensajes_contacto').
 * Permite listar, crear y responder mensajes desde el panel Admin.
 */
import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';
import { NotificationsService } from '../notifications/notifications.service';

export interface ContactMessage {
  id: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  leido: boolean;
  respondido: boolean;
  respuestaAdmin?: string;
  fechaRespuesta?: string;
  fecha: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/contact/contact.service.ts
export class ContactService implements OnModuleInit {
  constructor(
    private readonly db: DatabaseService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Asegura las columnas de respuesta en mensajes_contacto. */
  async onModuleInit(): Promise<void> {
    await this.db.query(`
      ALTER TABLE mensajes_contacto
      ADD COLUMN IF NOT EXISTS respondido BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS respuesta_admin TEXT,
      ADD COLUMN IF NOT EXISTS fecha_respuesta TIMESTAMP
    `);
  }

  async findAll(): Promise<ContactMessage[]> {
    const res = await this.db.query<ContactMessage>(
      `SELECT id, nombre, correo, asunto, mensaje, leido,
              COALESCE(respondido, false) AS respondido,
              respuesta_admin AS "respuestaAdmin",
              fecha_respuesta::text AS "fechaRespuesta",
              fecha_envio::text AS fecha
       FROM mensajes_contacto ORDER BY id DESC`,
    );
    return res.rows;
  }

  async create(payload: Omit<ContactMessage, 'id' | 'fecha' | 'leido' | 'respondido'>): Promise<ContactMessage> {
    const res = await this.db.query<ContactMessage>(
      `INSERT INTO mensajes_contacto (nombre, correo, asunto, mensaje)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nombre, correo, asunto, mensaje, leido,
                 COALESCE(respondido, false) AS respondido,
                 fecha_envio::text AS fecha`,
      [payload.nombre, payload.correo, payload.asunto, payload.mensaje],
    );
    return res.rows[0];
  }

  async reply(id: number, respuesta: string): Promise<ContactMessage> {
    if (!respuesta || !respuesta.trim()) {
      throw new BadRequestException('La respuesta no puede estar vacía');
    }
    const res = await this.db.query<ContactMessage>(
      `UPDATE mensajes_contacto
       SET respondido = true, leido = true, respuesta_admin = $1, fecha_respuesta = NOW()
       WHERE id = $2
       RETURNING id, nombre, correo, asunto, mensaje, leido, respondido,
                 respuesta_admin AS "respuestaAdmin",
                 fecha_respuesta::text AS "fechaRespuesta",
                 fecha_envio::text AS fecha`,
      [respuesta.trim(), id],
    );
    if (res.rowCount === 0) {
      throw new NotFoundException(`Mensaje con ID ${id} no encontrado`);
    }
    const msg = res.rows[0];
    await this.notifications.create({
      usuarioCorreo: msg.correo,
      tipo: 'contacto',
      titulo: `El refugio respondió tu mensaje: ${msg.asunto}`,
      mensaje: respuesta.trim(),
      referenciaId: msg.id,
    });
    return msg;
  }
}
