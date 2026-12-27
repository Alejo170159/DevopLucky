/**
 * Controlador REST para blog e historias (/api/blog).
 */
import { Controller, Get } from '@nestjs/common';
import { BlogPost, BlogService } from './blog.service';

@Controller('blog')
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
