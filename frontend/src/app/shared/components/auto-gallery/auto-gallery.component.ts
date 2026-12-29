/**
 * Capa de Presentación: En este componente reutilizable implemento una galería automática
 * con transición crossfade + Ken Burns cada 4 segundos en bucle infinito y pausa inteligente en hover.
 */
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auto-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      (mouseenter)="paused = true"
      (mouseleave)="paused = false"
      [style.height]="height"
      style="position:relative;overflow:hidden;width:100%;"
    >
      <img
        [src]="currentImage"
        [alt]="alt"
        class="m3-photo-kenburns"
        style="width:100%;height:100%;object-fit:cover;transition:opacity 500ms cubic-bezier(0.22, 1, 0.36, 1);"
      />
      @if (images.length > 1) {
        <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:5px;z-index:2;">
          @for (img of images; track $index; let i = $index) {
            <span
              [style.width]="activeIndex === i ? '20px' : '7px'"
              [style.background]="activeIndex === i ? 'var(--md-sys-color-primary)' : 'rgba(255,255,255,0.75)'"
              style="height:7px;border-radius:9999px;transition:width 300ms ease;"
            ></span>
          }
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/auto-gallery/auto-gallery.component.ts
export class AutoGalleryComponent implements OnInit, OnDestroy {
  @Input() images: string[] = [];
  @Input() alt = 'Imagen Fundación Lucky';
  @Input() height = '210px';

  activeIndex = 0;
  paused = false;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // Aquí inicio el temporizador automático cada 4 segundos en bucle infinito
    this.timer = setInterval(() => {
      if (!this.paused && this.images.length > 1) {
        this.activeIndex = (this.activeIndex + 1) % this.images.length;
      }
    }, 4000);
  }

  get currentImage(): string {
    if (this.images.length === 0) {
      return 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80';
    }
    return this.images[this.activeIndex % this.images.length];
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
