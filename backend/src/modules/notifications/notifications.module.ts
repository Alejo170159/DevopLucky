/**
 * Módulo global de notificaciones de NestJS.
 */
import { Global, Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Global()
@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
// Aquí defino la clase principal de backend/src/modules/notifications/notifications.module.ts
export class NotificationsModule {}
