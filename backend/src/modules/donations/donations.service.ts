/**
 * Servicio de donaciones y apadrinamientos conectado a PostgreSQL
 * (tabla 'donaciones_apadrinamientos'). Cero datos en memoria.
 */
import { BadRequestException, ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../config/database.service';
import { NotificationsService } from '../notifications/notifications.service';

export type DonationStatus = 'Pendiente de verificación' | 'Pendiente de verificación bancaria' | 'Aprobada' | 'Rechazada';

export interface Donation {
  id: number;
  donante: string;
  correo: string;
  monto: number;
  tipo: 'Única' | 'Apadrinamiento';
  metodo?: 'Transferencia' | 'QR' | 'PayPal';
  plan?: string;
  referencia?: string;
  numeroComprobante?: string;
  comprobanteHash?: string;
  estadoValidacionAuto?: 'valido_preliminar' | 'duplicado' | 'requiere_revision';
  comprobanteNombre?: string;
  comprobanteData?: string;
  mensaje?: string;
  estado: DonationStatus;
  fecha: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/donations/donations.service.ts
export class DonationsService implements OnModuleInit {
  constructor(
    private readonly db: DatabaseService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Aquí aseguro las columnas extendidas y los índices UNIQUE antifraude en donaciones_apadrinamientos. */
  async onModuleInit(): Promise<void> {
    await this.db.query(`
      ALTER TABLE donaciones_apadrinamientos
      ADD COLUMN IF NOT EXISTS metodo VARCHAR(30) DEFAULT 'Transferencia',
      ADD COLUMN IF NOT EXISTS plan VARCHAR(120),
      ADD COLUMN IF NOT EXISTS referencia VARCHAR(120),
      ADD COLUMN IF NOT EXISTS numero_comprobante VARCHAR(120),
      ADD COLUMN IF NOT EXISTS comprobante_hash VARCHAR(64),
      ADD COLUMN IF NOT EXISTS estado_validacion_auto VARCHAR(40) DEFAULT 'valido_preliminar',
      ADD COLUMN IF NOT EXISTS comprobante_nombre VARCHAR(200),
      ADD COLUMN IF NOT EXISTS comprobante_data TEXT,
      ADD COLUMN IF NOT EXISTS estado VARCHAR(50) DEFAULT 'Pendiente de verificación bancaria'
    `);
    await this.db.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_donaciones_numero_comprobante_unique
      ON donaciones_apadrinamientos (numero_comprobante) WHERE numero_comprobante IS NOT NULL
    `);
    await this.db.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_donaciones_comprobante_hash_unique
      ON donaciones_apadrinamientos (comprobante_hash) WHERE comprobante_hash IS NOT NULL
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

  /** Aquí listo todas las donaciones y apadrinamientos desde PostgreSQL. */
  async findAll(): Promise<Donation[]> {
    const res = await this.db.query<Donation>(
      `SELECT id, donante, correo, monto::float, tipo, metodo, plan, referencia,
              numero_comprobante AS "numeroComprobante",
              comprobante_hash AS "comprobanteHash",
              estado_validacion_auto AS "estadoValidacionAuto",
              comprobante_nombre AS "comprobanteNombre", comprobante_data AS "comprobanteData",
              mensaje, estado, fecha_donacion::text AS fecha
       FROM donaciones_apadrinamientos ORDER BY id DESC`,
    );
    return res.rows;
  }

  /** Aquí valido magic bytes reales (JPG/PNG/WEBP/PDF) y tamaño mínimo del comprobante en memoria. */
  private validateMagicBytes(buffer: Buffer): boolean {
    if (buffer.length < 500 || buffer.length > 5 * 1024 * 1024) return false;
    const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isWebp = buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    const isPdf = buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    return isJpg || isPng || isWebp || isPdf;
  }

  /** Aquí inserto una nueva donación o apadrinamiento en PostgreSQL aplicando control anti-duplicados SHA-256. */
  async create(payload: Omit<Donation, 'id' | 'fecha' | 'estado'>): Promise<Donation> {
    if (payload.tipo === 'Apadrinamiento' && Number(payload.monto) < 10) {
      throw new BadRequestException('El monto mínimo de apadrinamiento es $10');
    }

    const numeroComprobante = (payload.numeroComprobante || payload.referencia || '').trim() || null;
    let comprobanteHash: string | null = null;
    let estadoValidacionAuto: 'valido_preliminar' | 'requiere_revision' = 'requiere_revision';

    if (payload.comprobanteData) {
      const base64Part = payload.comprobanteData.includes(',')
        ? payload.comprobanteData.split(',')[1]
        : payload.comprobanteData;
      const buffer = Buffer.from(base64Part, 'base64');
      if (!this.validateMagicBytes(buffer)) {
        throw new BadRequestException('El comprobante debe ser una imagen válida (JPG, PNG, WEBP) o PDF menor a 5 MB.');
      }
      // Aquí calculo el hash SHA-256 en memoria antes de persistir el comprobante
      comprobanteHash = crypto.createHash('sha256').update(buffer).digest('hex');
      estadoValidacionAuto = numeroComprobante ? 'valido_preliminar' : 'requiere_revision';
    }

    // Aquí verifico en PostgreSQL que no exista ni el mismo hash SHA-256 ni el mismo número de comprobante
    if (comprobanteHash || numeroComprobante) {
      const dupCheck = await this.db.query<{ id: number }>(
        `SELECT id FROM donaciones_apadrinamientos
         WHERE ($1::varchar IS NOT NULL AND comprobante_hash = $1)
            OR ($2::varchar IS NOT NULL AND numero_comprobante = $2)
         LIMIT 1`,
        [comprobanteHash, numeroComprobante],
      );
      if (dupCheck.rows.length > 0) {
        throw new ConflictException('Este comprobante o número de referencia ya fue registrado anteriormente');
      }
    }

    const res = await this.db.query<Donation>(
      `INSERT INTO donaciones_apadrinamientos
        (donante, correo, monto, tipo, metodo, plan, referencia, numero_comprobante, comprobante_hash, estado_validacion_auto, comprobante_nombre, comprobante_data, mensaje, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'Pendiente de verificación bancaria')
       RETURNING id, donante, correo, monto::float, tipo, metodo, plan, referencia,
                 numero_comprobante AS "numeroComprobante",
                 comprobante_hash AS "comprobanteHash",
                 estado_validacion_auto AS "estadoValidacionAuto",
                 comprobante_nombre AS "comprobanteNombre", comprobante_data AS "comprobanteData",
                 mensaje, estado, fecha_donacion::text AS fecha`,
      [
        payload.donante,
        payload.correo,
        payload.monto,
        payload.tipo,
        payload.metodo ?? 'Transferencia',
        payload.plan ?? null,
        payload.referencia ?? numeroComprobante,
        numeroComprobante,
        comprobanteHash,
        estadoValidacionAuto,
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
