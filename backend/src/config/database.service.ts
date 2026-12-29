/**
 * Capa de Acceso a Datos: En este servicio global gestiono el pool de conexiones a PostgreSQL.
 * Me conecto a localhost:5434 (base lucky_tesis) y uso consultas parametrizadas ($1, $2...)
 * para evitar cualquier intento de inyección SQL.
 */
// Aquí importo el decorador Injectable y el ciclo de vida OnModuleDestroy desde NestJS
import { Injectable, OnModuleDestroy } from '@nestjs/common';
// Aquí importo Pool y los tipos de resultado desde el driver oficial de PostgreSQL (pg)
import { Pool, QueryResult, QueryResultRow } from 'pg';

// Marca la clase como un servicio inyectable en el contenedor de dependencias de NestJS
@Injectable()
// Aquí defino la clase principal de backend/src/config/database.service.ts
export class DatabaseService implements OnModuleDestroy {
  // Propiedad privada que almacena el pool de conexiones reutilizables a PostgreSQL
  private readonly pool: Pool;

  // Constructor que inicializa el pool con los parámetros de conexión
  constructor() {
    const host = process.env.DB_HOST ?? 'localhost';
    const port = Number(process.env.DB_PORT ?? 5434);
    const user = process.env.DB_USER ?? 'postgres';
    const database = process.env.DB_NAME ?? 'lucky_tesis';
    console.log(`PostgreSQL conectado -> host=${host}, port=${port}, user=${user}, database=${database}`);
    this.pool = new Pool({
      // Host del servidor PostgreSQL (por defecto localhost)
      host,
      // Puerto donde escucha PostgreSQL (5434 según configuración del usuario)
      port,
      // Usuario de conexión (por defecto postgres)
      user,
      // Contraseña del usuario postgres (1701)
      password: process.env.DB_PASSWORD ?? '1701',
      // Nombre de la base de datos creada para la tesis
      database,
    });
  }

  /**
   * Ejecuta una consulta SQL parametrizada contra PostgreSQL.
   * @param text Sentencia SQL con marcadores ($1, $2, etc.)
   * @param params Arreglo opcional de valores para evitar inyección SQL
   */
  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    // Delega la ejecución de la consulta al pool de conexiones
    return this.pool.query<T>(text, params);
  }

  /**
   * Cierra ordenadamente todas las conexiones del pool al apagar el servidor NestJS.
   */
  async onModuleDestroy(): Promise<void> {
    // Libera los recursos de red abiertos con PostgreSQL
    await this.pool.end();
  }
}
