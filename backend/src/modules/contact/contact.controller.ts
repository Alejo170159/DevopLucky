/**
 * Controlador REST para mensajes de contacto (/api/contact).
 */
import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ContactService } from './contact.service';
import type { ContactMessage } from './contact.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Get()
  findAll(): Promise<ContactMessage[]> {
    return this.contactService.findAll();
  }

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
