/**
 * Módulo raíz de la aplicación NestJS.
 * Importa todos los módulos funcionales de la plataforma Fundación Lucky.
 */
import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './config/database.module';
import { AnimalsModule } from './modules/animals/animals.module';
import { AdoptionsModule } from './modules/adoptions/adoptions.module';
import { DonationsModule } from './modules/donations/donations.module';
import { AuthModule } from './modules/auth/auth.module';
import { BlogModule } from './modules/blog/blog.module';
import { ContactModule } from './modules/contact/contact.module';
import { SiteConfigModule } from './modules/site-config/site-config.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditModule } from './common/services/audit.module';

@Module({
  imports: [
    // Aquí configuro el límite global de peticiones (60 por minuto por IP) con ThrottlerModule
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }]),
    DatabaseModule,
    AnimalsModule,
    AdoptionsModule,
    DonationsModule,
    AuthModule,
    BlogModule,
    ContactModule,
    SiteConfigModule,
    NotificationsModule,
    AuditModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
// Aquí defino la clase principal de backend/src/app.module.ts
export class AppModule {}
