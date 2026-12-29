/**
 * Controlador REST para mensajes de contacto (/api/contact).
 */
import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { ContactService } from './contact.service';
import type { ContactMessage } from './contact.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('contact')
// Aquí defino la clase principal de backend/src/modules/contact/contact.controller.ts
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Get()
  findAll(): Promise<ContactMessage[]> {
    return this.contactService.findAll();
  }

  // Limito el envío de mensajes a 8 por minuto por IP para evitar spam en mi bandeja
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post()
  create(@Body() payload: Omit<ContactMessage, 'id' | 'fecha' | 'leido' | 'respondido'>): Promise<ContactMessage> {
    return this.contactService.create(payload);
  }

  @UseGuards(AdminGuard)
  @Post(':id/reply')
  reply(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { respuesta: string },
  ): Promise<ContactMessage> {
    return this.contactService.reply(id, body.respuesta);
  }
}
