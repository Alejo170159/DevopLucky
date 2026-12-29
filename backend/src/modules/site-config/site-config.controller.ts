/**
 * Controlador REST para la configuración editable del sitio (/api/site-config)
 * y subida física de imágenes (/api/site-config/upload).
 */
import { BadRequestException, Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { SiteConfigService } from './site-config.service';
import type { SiteConfig } from './site-config.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('site-config')
// Aquí defino la clase principal de backend/src/modules/site-config/site-config.controller.ts
export class SiteConfigController {
  constructor(private readonly siteConfigService: SiteConfigService) {}

  /** Obtiene la configuración pública del sitio desde PostgreSQL. */
  @Get()
  getConfig(): Promise<SiteConfig> {
    return this.siteConfigService.getConfig();
  }

  /** Actualiza la configuración del sitio en PostgreSQL (solo rol admin). */
  @UseGuards(AdminGuard)
  @Patch()
  updateConfig(@Body() payload: Partial<SiteConfig>): Promise<SiteConfig> {
    return this.siteConfigService.updateConfig(payload);
  }

  /** Guarda una imagen en backend/uploads/ y devuelve su URL pública (solo rol admin). */
  @UseGuards(AdminGuard)
  @Post('upload')
  uploadImage(@Body() body: { filename: string; dataUrl: string }): { url: string } {
    const matches = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/.exec(body.dataUrl ?? '');
    if (!matches) {
      throw new BadRequestException('Formato de imagen no permitido (solo PNG, JPG, WEBP)');
    }
    const ext = matches[1].replace('jpeg', 'jpg');
    const buffer = Buffer.from(matches[2], 'base64');
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isWebp = buffer.slice(0, 4).toString('ascii') === 'RIFF';
    if (!isPng && !isJpg && !isWebp) {
      throw new BadRequestException('Archivo inválido: los magic bytes no corresponden a una imagen real');
    }
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeName = `${uniqueSuffix}-${(body.filename || 'imagen').replace(/[^a-zA-Z0-9._-]/g, '_')}.${ext}`;
    const filePath = path.join(process.cwd(), 'uploads', safeName);
    fs.writeFileSync(filePath, buffer);
    return { url: `/uploads/${safeName}` };
  }
}
