/**
 * Controlador REST para notificaciones internas de usuario (/api/notifications).
 */
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { NotificationItem } from './notifications.service';

@Controller('notifications')
// Aquí defino la clase principal de backend/src/modules/notifications/notifications.controller.ts
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findMine(@Query('correo') correo: string): Promise<NotificationItem[]> {
    if (!correo) return Promise.resolve([]);
    return this.notificationsService.findByEmail(correo);
  }

  @Patch('read-all')
  markAllRead(@Body() body: { correo: string }): Promise<void> {
    return this.notificationsService.markAllRead(body.correo ?? '');
  }

  @Patch(':id/read')
  markRead(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { correo: string },
  ): Promise<void> {
    return this.notificationsService.markRead(id, body.correo ?? '');
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Query('correo') correo: string,
  ): Promise<void> {
    return this.notificationsService.remove(id, correo ?? '');
  }
}
