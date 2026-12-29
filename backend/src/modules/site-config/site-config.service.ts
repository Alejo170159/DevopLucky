/**
 * Servicio de configuración del sitio (CMS) en NestJS.
 * Permite leer y editar en tiempo real los textos de Inicio, datos bancarios,
 * código QR, enlace PayPal y datos de contacto/footer desde el panel Admin.
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../../config/database.service';

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  storyTitle: string;
  storyText: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  qrImageUrl: string;
  paypalMeUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactSchedule?: string;
  contactCity?: string;
  contactBannerUrl?: string;
  footerText: string;
  impactCards: { id: number; value: string; label: string }[];
  sponsorshipPlans: { id: number; name: string; amount: number; badge: string; desc: string; active: boolean }[];
  announcements: { id: number; titulo: string; categoria: string; fecha: string; ubicacion: string; descripcion: string }[];
  blogPosts: { id: number; titulo: string; categoria: string; fecha: string; resumen: string }[];
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/site-config/site-config.service.ts
export class SiteConfigService implements OnModuleInit {
  constructor(private readonly db: DatabaseService) {}

  /** Crea la tabla configuracion_sitio en PostgreSQL si no existe e inicializa los datos. */
  async onModuleInit(): Promise<void> {
    await this.db.query(
      `CREATE TABLE IF NOT EXISTS configuracion_sitio (
        id INTEGER PRIMARY KEY,
        data JSONB NOT NULL
      )`,
    );
    const res = await this.db.query('SELECT id FROM configuracion_sitio WHERE id = 1');
    if (res.rowCount === 0) {
      await this.db.query('INSERT INTO configuracion_sitio (id, data) VALUES (1, $1)', [
        JSON.stringify(this.config),
      ]);
    }
  }
  private config: SiteConfig = {
    heroTitle: 'Dale una segunda oportunidad...',
    heroSubtitle:
      'Miles de animales están esperando un hogar lleno de amor. Únete a nuestra comunidad y cambia una vida hoy mismo.',
    ctaText: 'Adoptar Ahora',
    storyTitle: 'Nuestra Historia',
    storyText:
      'Comenzamos con un pequeño sueño: asegurar que cada animal tenga el amor y cuidado que merece. Hoy, gracias a personas como tú, hemos rescatado a cientos de amigos peludos.',
    bankName: 'Banco Pichincha',
    accountType: 'Cuenta de Ahorros',
    accountNumber: '2204589123',
    accountHolder: 'Fundación Lucky',
    qrImageUrl: 'assets/qr-transferencia.svg',
    paypalMeUrl: 'https://www.paypal.me/FundacionLucky',
    contactEmail: 'contacto@fundacionlucky.org',
    contactPhone: '+593 99 123 4567',
    contactSchedule: 'Lun - Sáb, 09:00 - 17:00',
    contactCity: 'Quito, Ecuador',
    contactBannerUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80',
    footerText: 'Fundación Lucky Bienestar Animal',
    impactCards: [
      { id: 1, value: '+320', label: 'Animales Rescatados' },
      { id: 2, value: '+245', label: 'Adopciones Felices' },
      { id: 3, value: '85', label: 'Padrinos Activos' },
    ],
    sponsorshipPlans: [
      { id: 1, name: 'Plan Huella Amiga', amount: 10, badge: 'Básico', desc: 'Alimentación básica y seguimiento mensual.', active: true },
      { id: 2, name: 'Plan Cuidado Integral', amount: 25, badge: 'Popular', desc: 'Alimentación, vitaminas, desparasitación y fotos de progreso.', active: true },
      { id: 3, name: 'Plan Héroe Completo', amount: 50, badge: 'Total', desc: 'Cobertura total, controles veterinarios, vacunas y visitas.', active: true },
    ],
    announcements: [
      { id: 1, titulo: 'Feria de Adopción Fin de Semana', categoria: 'Jornadas', fecha: 'Sábado 28 de Diciembre', ubicacion: 'Parque La Carolina', descripcion: 'Ven a conocer a más de 15 perritos y gatitos.' },
    ],
    blogPosts: [
      { id: 1, titulo: 'Consejos para los primeros días con tu perro adoptado', categoria: 'Blog', fecha: '2026-12-01', resumen: 'Aprende cómo preparar tu hogar.' },
    ],
  };

  /** Retorna la configuración actual del sitio desde PostgreSQL. */
  async getConfig(): Promise<SiteConfig> {
    const res = await this.db.query<{ data: SiteConfig }>(
      'SELECT data FROM configuracion_sitio WHERE id = 1',
    );
    if (res.rowCount && res.rows[0]) {
      this.config = res.rows[0].data;
    }
    return this.config;
  }

  /** Actualiza parcialmente la configuración del sitio y la guarda en PostgreSQL. */
  async updateConfig(payload: Partial<SiteConfig>): Promise<SiteConfig> {
    const current = await this.getConfig();
    this.config = { ...current, ...payload };
    await this.db.query(
      'UPDATE configuracion_sitio SET data = $1 WHERE id = 1',
      [JSON.stringify(this.config)],
    );
    return this.config;
  }
}
