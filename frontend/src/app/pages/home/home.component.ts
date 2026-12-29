/**
 * Página de inicio (Home) rediseñada con Material Design 3 Expressive.
 * Carga dinámicamente los textos del Hero y Nuestra Historia desde /api/site-config
 * para reflejar en tiempo real cualquier cambio guardado desde el panel Admin.
 */
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="m3-page">
      <!-- Hero principal con superficie tonal M3 y esquinas amplias -->
      <section style="background-color:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container);border-radius:28px;padding:3rem 2rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem;align-items:center;margin-bottom:2.5rem;">
        <div>
          <h1 style="font-size:2.4rem;font-weight:800;line-height:1.15;margin-bottom:1rem;">
            {{ heroTitle }}
          </h1>
          <p style="font-size:1.05rem;margin-bottom:1.75rem;opacity:0.9;">
            {{ heroSubtitle }}
          </p>
          <div style="display:flex;gap:1rem;flex-wrap:wrap;">
            <a routerLink="/catalogo" class="m3-btn-filled">{{ ctaText }}</a>
            <a routerLink="/historias" class="m3-btn-tonal">Conocer más</a>
          </div>
        </div>
        <div style="display:flex;gap:1rem;justify-content:center;">
          <img
            src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80"
            alt="Perro feliz"
            style="width:48%;height:220px;object-fit:cover;border-radius:20px;"
          />
          <img
            src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80"
            alt="Gato curioso"
            style="width:48%;height:220px;object-fit:cover;border-radius:20px;"
          />
        </div>
      </section>

      <!-- Sección Nuestra Historia en tarjeta M3 -->
      <section class="m3-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2rem;align-items:center;margin-bottom:2.5rem;">
        <img
          src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=80"
          alt="Nuestra Historia"
          style="width:100%;height:240px;object-fit:cover;border-radius:16px;"
        />
        <div>
          <h2 style="font-size:1.75rem;font-weight:700;margin-bottom:0.75rem;">{{ storyTitle }}</h2>
          <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1.5rem;">
            {{ storyText }}
          </p>
          <a routerLink="/historias" class="m3-btn-filled">Leer Más</a>
        </div>
      </section>

      <!-- Tarjetas de impacto en cifras -->
      <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1.25rem;margin-bottom:2.5rem;">
        <div class="m3-card" style="text-align:center;">
          <h3 style="font-size:2rem;font-weight:800;color:var(--md-sys-color-primary);">+320</h3>
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Animales Rescatados</p>
        </div>
        <div class="m3-card" style="text-align:center;">
          <h3 style="font-size:2rem;font-weight:800;color:var(--md-sys-color-primary);">+245</h3>
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Adopciones Felices</p>
        </div>
        <div class="m3-card" style="text-align:center;">
          <h3 style="font-size:2rem;font-weight:800;color:var(--md-sys-color-primary);">85</h3>
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Padrinos Activos</p>
        </div>
      </section>

      <!-- Cómo puedes ayudar -->
      <section class="m3-card" style="text-align:center;">
        <h2 style="font-size:1.75rem;font-weight:800;margin-bottom:0.5rem;">¿Cómo puedes ayudar?</h2>
        <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1.5rem;">
          Cada acción suma para brindarles una segunda oportunidad.
        </p>
        <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
          <a routerLink="/catalogo" class="m3-btn-filled">Adoptar</a>
          <a routerLink="/apadrinamiento" class="m3-btn-tonal">Apadrinar ($10+)</a>
          <a routerLink="/donaciones" class="m3-btn-tonal">Donar</a>
          <a routerLink="/anuncios" class="m3-btn-outlined">Ver Anuncios</a>
        </div>
      </section>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/home/home.component.ts
export class HomeComponent implements OnInit {
  private readonly api = inject(ApiService);

  heroTitle = 'Dale una segunda oportunidad...';
  heroSubtitle =
    'Miles de animales están esperando un hogar lleno de amor. Únete a nuestra comunidad y cambia una vida hoy mismo.';
  ctaText = 'Adoptar Ahora';
  storyTitle = 'Nuestra Historia';
  storyText =
    'Comenzamos con un pequeño sueño: asegurar que cada animal tenga el amor y cuidado que merece. Hoy, gracias a personas como tú, hemos rescatado a cientos de amigos peludos.';

  ngOnInit(): void {
    this.api.getSiteConfig().subscribe({
      next: (cfg) => {
        this.heroTitle = cfg.heroTitle;
        this.heroSubtitle = cfg.heroSubtitle;
        this.ctaText = cfg.ctaText;
        this.storyTitle = cfg.storyTitle;
        this.storyText = cfg.storyText;
      },
    });
  }
}

