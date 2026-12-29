/**
 * Servicio de blog e historias de éxito (datos simulados / mock).
 */
import { Injectable } from '@nestjs/common';

export interface BlogPost {
  id: number;
  titulo: string;
  resumen: string;
  categoria: 'Blog' | 'Historia';
  fecha: string;
  imagen: string;
}

@Injectable()
// Aquí defino la clase principal de backend/src/modules/blog/blog.service.ts
export class BlogService {
  private posts: BlogPost[] = [
    {
      id: 1,
      titulo: 'Consejos para los primeros días con tu perro adoptado',
      resumen:
        'Aprende cómo preparar tu hogar y brindar tranquilidad a tu nuevo compañero.',
      categoria: 'Blog',
      fecha: '2026-12-01',
      imagen:
        'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 2,
      titulo: 'La historia de Toby: de la calle a un hogar lleno de amor',
      resumen:
        'Toby fue rescatado hace 6 meses y hoy disfruta de caminatas diarias con su nueva familia.',
      categoria: 'Historia',
      fecha: '2026-12-05',
      imagen:
        'https://images.unsplash.com/photo-1591160690555-5debfba289f0?auto=format&fit=crop&w=600&q=80',
    },
  ];

  /**
   * Retorna todas las publicaciones de blog e historias de éxito.
   */
  findAll(): BlogPost[] {
    return this.posts;
  }
}
