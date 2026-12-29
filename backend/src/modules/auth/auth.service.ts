/**
 * Servicio de autenticación conectado a PostgreSQL (tabla 'usuarios').
 * Semilla automática del administrador victoralejandrofaicanpillajo42@gmail.com
 * con contraseña hasheada mediante crypto.scryptSync.
 */
import { BadRequestException, ConflictException, Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../config/database.service';
import { isValidEcuadorianCedula } from '../../common/utils/cedula.validator';

export interface AuthResponse {
  success: boolean;
  message: string;
  user: {
    id: number;
    nombre: string;
    correo: string;
    rol: 'admin' | 'usuario';
  };
  token: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/auth/auth.service.ts
export class AuthService implements OnModuleInit {
  private readonly salt = 'lucky_tesis_salt_2026';

  constructor(private readonly db: DatabaseService) {}

  /** Inserta al administrador y asegura columnas de perfil en PostgreSQL. */
  async onModuleInit(): Promise<void> {
    await this.db.query(`
      ALTER TABLE usuarios
      ADD COLUMN IF NOT EXISTS foto_url TEXT,
      ADD COLUMN IF NOT EXISTS cedula VARCHAR(10),
      ADD COLUMN IF NOT EXISTS telefono VARCHAR(15),
      ADD COLUMN IF NOT EXISTS sector VARCHAR(120),
      ADD COLUMN IF NOT EXISTS direccion TEXT,
      ADD COLUMN IF NOT EXISTS tipo_vivienda VARCHAR(60),
      ADD COLUMN IF NOT EXISTS fecha_actualizacion TIMESTAMP
    `);
    const adminEmail = 'victoralejandrofaicanpillajo42@gmail.com';
    const existing = await this.db.query('SELECT id FROM usuarios WHERE correo = $1', [adminEmail]);
    if (existing.rowCount === 0) {
      const hash = crypto.scryptSync('Nani1701', this.salt, 64).toString('hex');
      await this.db.query(
        'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES ($1, $2, $3, $4)',
        ['Víctor Alejandro (Admin)', adminEmail, hash, 'admin'],
      );
    }
  }

  /** Inicia sesión validando el correo y el hash de la contraseña en PostgreSQL. */
  async login(correo: string, password = ''): Promise<AuthResponse> {
    const email = (correo ?? '').trim().toLowerCase();
    const res = await this.db.query<{ id: number; nombre: string; correo: string; password_hash: string; rol: 'admin' | 'usuario' }>(
      'SELECT id, nombre, correo, password_hash, rol FROM usuarios WHERE correo = $1',
      [email],
    );
    if (res.rowCount === 0) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    const user = res.rows[0];
    const inputHash = crypto.scryptSync(password, this.salt, 64).toString('hex');
    if (inputHash !== user.password_hash) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }
    return {
      success: true,
      message: user.rol === 'admin' ? 'Bienvenido, Administrador' : 'Inicio de sesión exitoso',
      user: { id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol },
      token: user.rol === 'admin' ? 'mock-jwt-token-lucky-admin-2026' : `mock-jwt-token-lucky-user-${user.id}`,
    };
  }

  /** Registra un nuevo usuario en PostgreSQL con contraseña hasheada. */
  async register(nombre: string, correo: string, password = ''): Promise<AuthResponse> {
    const email = (correo ?? '').trim().toLowerCase();
    const existing = await this.db.query('SELECT id FROM usuarios WHERE correo = $1', [email]);
    if (existing.rowCount && existing.rowCount > 0) {
      throw new ConflictException('El correo ya está registrado');
    }
    const hash = crypto.scryptSync(password || '123456', this.salt, 64).toString('hex');
    const res = await this.db.query<{ id: number; nombre: string; correo: string; rol: 'admin' | 'usuario' }>(
      'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES ($1, $2, $3, $4) RETURNING id, nombre, correo, rol',
      [nombre, email, hash, 'usuario'],
    );
    const user = res.rows[0];
    return {
      success: true,
      message: 'Usuario registrado en PostgreSQL',
      user,
      token: `mock-jwt-token-lucky-user-${user.id}`,
    };
  }

  /** Obtiene los datos del perfil del usuario (sin password_hash). */
  async getProfile(correo: string): Promise<Record<string, unknown>> {
    const res = await this.db.query(
      `SELECT id, nombre, correo, rol, foto_url AS "fotoUrl", cedula, telefono,
              sector, direccion, tipo_vivienda AS "tipoVivienda",
              creado_en::text AS "creadoEn", fecha_actualizacion::text AS "fechaActualizacion"
       FROM usuarios WHERE correo = $1`,
      [correo.trim().toLowerCase()],
    );
    if (res.rowCount === 0) throw new UnauthorizedException('Usuario no encontrado');
    return res.rows[0];
  }

  /** Actualiza los datos personales del usuario validando cédula y celular de Ecuador. */
  async updateProfile(
    correo: string,
    payload: { nombre?: string; cedula?: string; telefono?: string; sector?: string; direccion?: string; tipoVivienda?: string; fotoUrl?: string },
  ): Promise<Record<string, unknown>> {
    if (payload.cedula && !isValidEcuadorianCedula(payload.cedula)) {
      throw new BadRequestException('La cédula ecuatoriana ingresada no es válida');
    }
    if (payload.cedula) {
      const dup = await this.db.query(
        'SELECT id FROM usuarios WHERE cedula = $1 AND correo <> $2',
        [payload.cedula, correo.trim().toLowerCase()],
      );
      if (dup.rowCount && dup.rowCount > 0) {
        throw new ConflictException('Esta cédula ya está registrada en otra cuenta');
      }
    }
    if (payload.telefono && !/^09\d{8}$/.test(payload.telefono)) {
      throw new BadRequestException('El celular debe tener formato Ecuador (09xxxxxxxx)');
    }
    const res = await this.db.query(
      `UPDATE usuarios
       SET nombre = COALESCE($1, nombre), cedula = COALESCE($2, cedula),
           telefono = COALESCE($3, telefono), sector = COALESCE($4, sector),
           direccion = COALESCE($5, direccion), tipo_vivienda = COALESCE($6, tipo_vivienda),
           foto_url = COALESCE($7, foto_url), fecha_actualizacion = NOW()
       WHERE correo = $8
       RETURNING id, nombre, correo, rol, foto_url AS "fotoUrl", cedula, telefono,
                 sector, direccion, tipo_vivienda AS "tipoVivienda"`,
      [
        payload.nombre ?? null,
        payload.cedula ?? null,
        payload.telefono ?? null,
        payload.sector ?? null,
        payload.direccion ?? null,
        payload.tipoVivienda ?? null,
        payload.fotoUrl ?? null,
        correo.trim().toLowerCase(),
      ],
    );
    return res.rows[0];
  }

  /** Cambia la contraseña verificando la contraseña actual con crypto.scryptSync. */
  async changePassword(correo: string, currentPass: string, newPass: string): Promise<{ message: string }> {
    if (!newPass || newPass.length < 8) {
      throw new BadRequestException('La nueva contraseña debe tener al menos 8 caracteres');
    }
    const res = await this.db.query<{ password_hash: string }>(
      'SELECT password_hash FROM usuarios WHERE correo = $1',
      [correo.trim().toLowerCase()],
    );
    if (res.rowCount === 0) throw new UnauthorizedException('Usuario no encontrado');
    const currentHash = crypto.scryptSync(currentPass, this.salt, 64).toString('hex');
    if (currentHash !== res.rows[0].password_hash) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }
    const newHash = crypto.scryptSync(newPass, this.salt, 64).toString('hex');
    await this.db.query(
      'UPDATE usuarios SET password_hash = $1, fecha_actualizacion = NOW() WHERE correo = $2',
      [newHash, correo.trim().toLowerCase()],
    );
    return { message: 'Contraseña actualizada correctamente' };
  }
}
