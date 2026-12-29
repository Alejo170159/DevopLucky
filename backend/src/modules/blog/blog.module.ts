/**
 * Módulo de blog e historias de NestJS.
 */
import { Module } from '@nestjs/common';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';

@Module({
  controllers: [BlogController],
  providers: [BlogService],
})
// Aquí defino la clase principal de backend/src/modules/blog/blog.module.ts
export class BlogModule {}
