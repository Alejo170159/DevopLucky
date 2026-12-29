/**
 * Servicio de solicitudes de adopción conectado a PostgreSQL (tabla 'solicitudes_adopcion').
 * Permite listar, crear, actualizar estado/comentario y eliminar solicitudes.
 */
import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';
import { NotificationsService } from '../notifications/notifications.service';

export interface AdoptionRequest {
  id: number;
  animalId: number;
  animalNombre: string;
  solicitante: string;
  correo: string;
  telefono: string;
  estado: 'Pendiente' | 'Aceptada' | 'Aprobada' | 'Rechazada';
  comentarioAdmin?: string;
  fechaRevision?: string;
  fecha: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/adoptions/adoptions.service.ts
export class AdoptionsService implements OnModuleInit {
  constructor(
    private readonly db: DatabaseService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Asegura las columnas de revisión y el CHECK de estados en solicitudes_adopcion. */
  async onModuleInit(): Promise<void> {
    await this.db.query(`
      ALTER TABLE solicitudes_adopcion
      ADD COLUMN IF NOT EXISTS comentario_admin TEXT,
      ADD COLUMN IF NOT EXISTS fecha_revision TIMESTAMP
    `);
    await this.db.query(`
      ALTER TABLE solicitudes_adopcion DROP CONSTRAINT IF EXISTS solicitudes_adopcion_estado_check
    `);
    await this.db.query(`
      ALTER TABLE solicitudes_adopcion ADD CONSTRAINT solicitudes_adopcion_estado_check
      CHECK (estado IN ('Pendiente', 'Aceptada', 'Aprobada', 'Rechazada'))
    `);
  }

  async findAll(): Promise<AdoptionRequest[]> {
    const res = await this.db.query<AdoptionRequest>(
      `SELECT s.id, s.animal_id AS "animalId", COALESCE(a.nombre, 'Mascota') AS "animalNombre",
              s.solicitante, s.correo, s.telefono, s.estado,
              s.comentario_admin AS "comentarioAdmin",
              s.fecha_revision::text AS "fechaRevision",
              s.fecha_solicitud::text AS fecha
       FROM solicitudes_adopcion s
       LEFT JOIN animales a ON a.id = s.animal_id
       ORDER BY s.id DESC`,
    );
    return res.rows;
  }

  async create(payload: Omit<AdoptionRequest, 'id' | 'estado' | 'fecha'>): Promise<AdoptionRequest> {
    const res = await this.db.query<AdoptionRequest>(
      `INSERT INTO solicitudes_adopcion (animal_id, solicitante, correo, telefono, estado)
       VALUES ($1, $2, $3, $4, 'Pendiente')
       RETURNING id, animal_id AS "animalId", solicitante, correo, telefono, estado, fecha_solicitud::text AS fecha`,
      [payload.animalId, payload.solicitante, payload.correo, payload.telefono],
    );
    return { ...res.rows[0], animalNombre: payload.animalNombre };
  }

  async update(
    id: number,
    estado: AdoptionRequest['estado'],
    comentarioAdmin?: string,
  ): Promise<AdoptionRequest> {
    const res = await this.db.query<AdoptionRequest>(
      `UPDATE solicitudes_adopcion
       SET estado = $1, comentario_admin = $2, fecha_revision = NOW()
       WHERE id = $3
       RETURNING id, animal_id AS "animalId", solicitante, correo, telefono, estado,
                 comentario_admin AS "comentarioAdmin", fecha_revision::text AS "fechaRevision",
                 fecha_solicitud::text AS fecha`,
      [estado, comentarioAdmin ?? null, id],
    );
    if (res.rowCount === 0) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }
    const updated = res.rows[0];
    const isAccepted = estado === 'Aceptada' || estado === 'Aprobada';
    await this.notifications.create({
      usuarioCorreo: updated.correo,
      tipo: 'adopcion',
      titulo: isAccepted
        ? '¡Felicidades! Tu solicitud de adopción fue aceptada 🎉'
        : `Actualización sobre tu solicitud de adopción (${estado})`,
      mensaje: comentarioAdmin || `El estado de tu solicitud cambió a ${estado}.`,
      referenciaId: updated.id,
    });
    return { ...updated, animalNombre: 'Mascota' };
  }

  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    const res = await this.db.query('DELETE FROM solicitudes_adopcion WHERE id = $1', [id]);
    if (res.rowCount === 0) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }
    return { deleted: true, id };
  }
}
