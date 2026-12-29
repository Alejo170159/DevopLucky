/**
 * Servicio de gestión de animales conectado a PostgreSQL (tabla 'animales').
 * Ejecuta consultas SQL parametrizadas mediante DatabaseService.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';

/**
 * Interfaz que representa la estructura de un animal en el refugio.
 */
export interface Animal {
  id: number;
  nombre: string;
  especie: 'Perro' | 'Gato' | 'Otro';
  raza: string;
  edad: string;
  tamano: 'Pequeño' | 'Mediano' | 'Grande';
  estado: 'Disponible' | 'Adoptado' | 'En tratamiento';
  descripcion: string;
  imagen: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/animals/animals.service.ts
export class AnimalsService {
  constructor(private readonly db: DatabaseService) {}

  /** Retorna la lista completa de animales registrados en PostgreSQL. */
  async findAll(): Promise<Animal[]> {
    const res = await this.db.query<Animal>(
      'SELECT id, nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url AS imagen FROM animales ORDER BY id ASC',
    );
    return res.rows;
  }

  /** Busca un animal por su identificador único. */
  async findOne(id: number): Promise<Animal> {
    const res = await this.db.query<Animal>(
      'SELECT id, nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url AS imagen FROM animales WHERE id = $1',
      [id],
    );
    if (res.rowCount === 0) {
      throw new NotFoundException(`Animal con ID ${id} no encontrado`);
    }
    return res.rows[0];
  }

  /** Registra un nuevo animal en PostgreSQL. */
  async create(payload: Omit<Animal, 'id'>): Promise<Animal> {
    const res = await this.db.query<Animal>(
      `INSERT INTO animales (nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url AS imagen`,
      [
        payload.nombre,
        payload.especie,
        payload.raza,
        payload.edad,
        payload.tamano,
        payload.estado,
        payload.descripcion,
        payload.imagen,
      ],
    );
    return res.rows[0];
  }

  /** Actualiza parcialmente los datos de un animal existente. */
  async update(
    id: number,
    payload: Partial<Omit<Animal, 'id'>>,
  ): Promise<Animal> {
    const current = await this.findOne(id);
    const updated = { ...current, ...payload };
    const res = await this.db.query<Animal>(
      `UPDATE animales
       SET nombre = $1, especie = $2, raza = $3, edad = $4, tamano = $5, estado = $6, descripcion = $7, imagen_url = $8
       WHERE id = $9
       RETURNING id, nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url AS imagen`,
      [
        updated.nombre,
        updated.especie,
        updated.raza,
        updated.edad,
        updated.tamano,
        updated.estado,
        updated.descripcion,
        updated.imagen,
        id,
      ],
    );
    return res.rows[0];
  }

  /** Elimina un animal de PostgreSQL según su ID. */
  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    const res = await this.db.query('DELETE FROM animales WHERE id = $1', [id]);
    if (res.rowCount === 0) {
      throw new NotFoundException(`Animal con ID ${id} no encontrado`);
    }
    return { deleted: true, id };
  }
}
