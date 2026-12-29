/**
 * Componente de pie de página (Footer) limpio para escritorio (PC).
 * Reemplaza la barra móvil inferior y el botón flotante suelto por un footer integrado.
 */
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- Pie de página tonal M3 integrado limpiamente al final del contenido -->
    <footer class="m3-desktop-footer">
      <div class="m3-footer-inner">
        <span style="font-weight:700;color:var(--md-sys-color-on-surface);">
          Fundación Lucky Bienestar Animal
        </span>
        <span style="color:var(--md-sys-color-on-surface-variant);font-size:0.9rem;">
          © 2026 Todos los derechos reservados
        </span>
        <div style="display:flex;gap:1.25rem;flex-wrap:wrap;">
          <a routerLink="/catalogo" class="m3-link">Animales</a>
          <a routerLink="/apadrinamiento" class="m3-link">Apadrinar</a>
          <a routerLink="/donaciones" class="m3-link">Donar</a>
          <a routerLink="/contacto" class="m3-link">Contacto</a>
        </div>
      </div>
    </footer>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/footer/footer.component.ts
export class FooterComponent {}
