/**
 * Módulo de configuración del sitio (CMS) en NestJS.
 */
import { Module } from '@nestjs/common';
import { SiteConfigController } from './site-config.controller';
import { SiteConfigService } from './site-config.service';

@Module({
  controllers: [SiteConfigController],
  providers: [SiteConfigService],
})
// Aquí defino la clase principal de backend/src/modules/site-config/site-config.module.ts
export class SiteConfigModule {}
