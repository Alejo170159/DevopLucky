/**
 * Controlador REST para blog e historias (/api/blog).
 */
import { Controller, Get } from '@nestjs/common';
import { BlogPost, BlogService } from './blog.service';

@Controller('blog')
// Aquí defino la clase principal de backend/src/modules/blog/blog.controller.ts
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  /**
   * Obtiene todas las entradas del blog e historias de adopción.
   */
  @Get()
  findAll(): BlogPost[] {
    return this.blogService.findAll();
  }
}
