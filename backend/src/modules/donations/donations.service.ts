/**
 * Servicio de donaciones y apadrinamientos conectado a PostgreSQL
 * (tabla 'donaciones_apadrinamientos'). Cero datos en memoria.
 */
import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';
import { NotificationsService } from '../notifications/notifications.service';

export type DonationStatus = 'Pendiente de verificación' | 'Aprobada' | 'Rechazada';

export interface Donation {
  id: number;
  donante: string;
  correo: string;
  monto: number;
  tipo: 'Única' | 'Apadrinamiento';
  metodo?: 'Transferencia' | 'QR' | 'PayPal';
  plan?: string;
  referencia?: string;
  comprobanteNombre?: string;
  comprobanteData?: string;
  mensaje?: string;
  estado: DonationStatus;
  fecha: string;
}

@Injectable()
export class DonationsService implements OnModuleInit {
  constructor(
    private readonly db: DatabaseService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Asegura las columnas extendidas en donaciones_apadrinamientos. */
  async onModuleInit(): Promise<void> {
    await this.db.query(`
      ALTER TABLE donaciones_apadrinamientos
      ADD COLUMN IF NOT EXISTS metodo VARCHAR(30) DEFAULT 'Transferencia',
      ADD COLUMN IF NOT EXISTS plan VARCHAR(120),
      ADD COLUMN IF NOT EXISTS referencia VARCHAR(120),
      ADD COLUMN IF NOT EXISTS comprobante_nombre VARCHAR(200),
      ADD COLUMN IF NOT EXISTS comprobante_data TEXT,
      ADD COLUMN IF NOT EXISTS estado VARCHAR(40) DEFAULT 'Pendiente de verificación'
    `);
    const count = await this.db.query('SELECT COUNT(*) FROM donaciones_apadrinamientos');
    if (Number(count.rows[0].count) === 0) {
      await this.db.query(
        `INSERT INTO donaciones_apadrinamientos (donante, correo, monto, tipo, metodo, plan, referencia, comprobante_nombre, mensaje, estado) VALUES
        ('Ana Torres', 'ana@example.com', 25, 'Apadrinamiento', 'Transferencia', 'Plan Cuidado Integral ($25/mes)', 'TRF-88412', 'comprobante-ana.png', 'Para el alimento de Max', 'Aprobada'),
        ('Carlos Mendoza', 'carlos@example.com', 10, 'Apadrinamiento', 'QR', 'Plan Huella Amiga ($10/mes)', 'TRF-99201', 'comprobante-carlos.jpg', 'Apoyo mensual', 'Pendiente de verificación')`,
      );
    }
  }

  /** Lista todas las donaciones y apadrinamientos desde PostgreSQL. */
  async findAll(): Promise<Donation[]> {
    const res = await this.db.query<Donation>(
      `SELECT id, donante, correo, monto::float, tipo, metodo, plan, referencia,
              comprobante_nombre AS "comprobanteNombre", comprobante_data AS "comprobanteData",
              mensaje, estado, fecha_donacion::text AS fecha
       FROM donaciones_apadrinamientos ORDER BY id DESC`,
    );
    return res.rows;
  }

  /** Inserta una nueva donación o apadrinamiento en PostgreSQL. */
  async create(payload: Omit<Donation, 'id' | 'fecha' | 'estado'>): Promise<Donation> {
    if (payload.tipo === 'Apadrinamiento' && Number(payload.monto) < 10) {
      throw new BadRequestException('El monto mínimo de apadrinamiento es $10');
    }
    const res = await this.db.query<Donation>(
      `INSERT INTO donaciones_apadrinamientos
        (donante, correo, monto, tipo, metodo, plan, referencia, comprobante_nombre, comprobante_data, mensaje, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Pendiente de verificación')
       RETURNING id, donante, correo, monto::float, tipo, metodo, plan, referencia,
                 comprobante_nombre AS "comprobanteNombre", comprobante_data AS "comprobanteData",
                 mensaje, estado, fecha_donacion::text AS fecha`,
      [
        payload.donante,
        payload.correo,
        payload.monto,
        payload.tipo,
        payload.metodo ?? 'Transferencia',
        payload.plan ?? null,
        payload.referencia ?? null,
        payload.comprobanteNombre ?? null,
        payload.comprobanteData ?? null,
        payload.mensaje ?? null,
      ],
    );
    return res.rows[0];
  }

  /** Actualiza el estado de verificación en PostgreSQL. */
  async updateStatus(id: number, estado: DonationStatus): Promise<Donation> {
    const res = await this.db.query<Donation>(
      `UPDATE donaciones_apadrinamientos SET estado = $1 WHERE id = $2
       RETURNING id, donante, correo, monto::float, tipo, metodo, plan, referencia,
                 comprobante_nombre AS "comprobanteNombre", comprobante_data AS "comprobanteData",
                 mensaje, estado, fecha_donacion::text AS fecha`,
      [estado, id],
    );
    if (res.rowCount === 0) {
      throw new NotFoundException(`Donación con ID ${id} no encontrada`);
    }
    const d = res.rows[0];
    const isSponsor = d.tipo === 'Apadrinamiento';
    await this.notifications.create({
      usuarioCorreo: d.correo,
      tipo: isSponsor ? 'apadrinamiento' : 'donacion',
      titulo:
        estado === 'Aprobada'
          ? isSponsor
            ? `¡Gracias por ser padrino! Tu apadrinamiento fue aprobado 🐾`
            : `¡Gracias de corazón! Tu donación de $${d.monto} fue recibida con éxito 🧡`
          : `Observación en tu comprobante de ${isSponsor ? 'apadrinamiento' : 'donación'}`,
      mensaje:
        estado === 'Aprobada'
          ? `Aporte de $${d.monto} (${d.plan || d.tipo}) verificado correctamente.`
          : `No pudimos verificar tu comprobante de $${d.monto}. Contáctanos para revisarlo.`,
      referenciaId: d.id,
    });
    return d;
  }
}
