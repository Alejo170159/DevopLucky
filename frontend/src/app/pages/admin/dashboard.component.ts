/**
 * Dashboard Administrativo estilo Material Admin 100% interactivo con paleta naranja/crema M3 Expressive.
 * Todas las tarjetas KPI, bloque de Administrador, campana de notificaciones, buscador en vivo,
 * chips de filtro y filas de comprobantes responden al clic con navegación o filtrado real.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { AdoptionRequest, Animal, ContactMessage, Donation, SiteConfig } from '../../core/models/animal.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div style="display:grid;grid-template-columns:250px 1fr;min-height:calc(100vh - 72px);background:var(--md-sys-color-surface);">
      <!-- Sidebar lateral izquierdo -->
      <aside style="background:var(--md-sys-color-surface-container-low);border-right:1px solid var(--md-sys-color-outline-variant);padding:1.5rem 1rem;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div style="padding:0 0.75rem 1.25rem;border-bottom:1px solid var(--md-sys-color-outline-variant);margin-bottom:1rem;">
            <strong style="font-size:1.05rem;color:var(--md-sys-color-primary);">Lucky Admin</strong>
            <p style="font-size:0.78rem;color:var(--md-sys-color-on-surface-variant);">Panel de Control</p>
          </div>
          <nav style="display:flex;flex-direction:column;gap:0.35rem;">
            <button type="button" (click)="activeTab = 'resumen'" [class]="activeTab === 'resumen' ? 'm3-btn-tonal' : 'm3-desktop-nav-link'" style="justify-content:flex-start;width:100%;">
              <span class="material-symbols-outlined">dashboard</span><span>Dashboard</span>
            </button>
            <button type="button" (click)="activeTab = 'cms'" [class]="activeTab === 'cms' ? 'm3-btn-tonal' : 'm3-desktop-nav-link'" style="justify-content:flex-start;width:100%;">
              <span class="material-symbols-outlined">edit_note</span><span>Editor Web (CMS)</span>
            </button>
            <button type="button" (click)="activeTab = 'mensajes'" [class]="activeTab === 'mensajes' ? 'm3-btn-tonal' : 'm3-desktop-nav-link'" style="justify-content:flex-start;width:100%;">
              <span class="material-symbols-outlined">mail</span><span>Mensajes ({{ messages.length }})</span>
            </button>
            <button type="button" (click)="activeTab = 'auditoria'; loadAudit()" [class]="activeTab === 'auditoria' ? 'm3-btn-tonal' : 'm3-desktop-nav-link'" style="justify-content:flex-start;width:100%;">
              <span class="material-symbols-outlined">history</span><span>Auditoría</span>
            </button>
            <a routerLink="/admin/mascotas" class="m3-desktop-nav-link" style="justify-content:flex-start;">
              <span class="material-symbols-outlined">pets</span><span>Animales</span>
            </a>
            <a routerLink="/admin/solicitudes" class="m3-desktop-nav-link" style="justify-content:flex-start;">
              <span class="material-symbols-outlined">assignment</span><span>Solicitudes</span>
            </a>
            <a routerLink="/anuncios" class="m3-desktop-nav-link" style="justify-content:flex-start;">
              <span class="material-symbols-outlined">campaign</span><span>Anuncios</span>
            </a>
            <a routerLink="/blog" class="m3-desktop-nav-link" style="justify-content:flex-start;">
              <span class="material-symbols-outlined">article</span><span>Blog</span>
            </a>
            <a routerLink="/" class="m3-desktop-nav-link" style="justify-content:flex-start;">
              <span class="material-symbols-outlined">public</span><span>Volver al Sitio</span>
            </a>
          </nav>
        </div>
        <button type="button" (click)="auth.logout()" class="m3-btn-danger" style="width:100%;padding:0.65rem;">
          Cerrar Sesión
        </button>
      </aside>

      <!-- Área principal -->
      <div style="padding:1.75rem 2rem;overflow-x:hidden;">
        <!-- Topbar con buscador en vivo y campana desplegable -->
        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1.75rem;position:relative;">
          <input type="text" [(ngModel)]="searchTerm" placeholder="Buscar en el panel (nombre, plan, estado)..." class="m3-input" style="max-width:360px;" />
          <div style="display:flex;align-items:center;gap:1.25rem;">
            <button type="button" (click)="showNotifications = !showNotifications" style="position:relative;display:inline-flex;align-items:center;background:none;border:none;cursor:pointer;padding:0.25rem;">
              <span class="material-symbols-outlined" style="color:var(--md-sys-color-on-surface-variant);">notifications</span>
              <span style="position:absolute;top:-4px;right:-6px;background:var(--md-sys-color-primary);color:#fff;font-size:0.7rem;font-weight:700;padding:1px 6px;border-radius:9999px;">
                {{ pendingCount + messages.length }}
              </span>
            </button>
            <span style="font-size:0.88rem;font-weight:600;color:var(--md-sys-color-on-surface-variant);">
              {{ auth.currentUser()?.correo }}
            </span>
          </div>

          @if (showNotifications) {
            <div class="m3-card" style="position:absolute;top:48px;right:0;width:300px;z-index:200;box-shadow:0 12px 28px rgba(0,0,0,0.18);">
              <strong style="display:block;margin-bottom:0.65rem;">Notificaciones</strong>
              <button type="button" (click)="filterStatus = 'Pendiente de verificación'; showNotifications = false" class="m3-btn-tonal" style="width:100%;justify-content:flex-start;margin-bottom:0.5rem;">
                {{ pendingCount }} comprobantes pendientes
              </button>
              <button type="button" (click)="activeTab = 'mensajes'; showNotifications = false" class="m3-btn-tonal" style="width:100%;justify-content:flex-start;">
                {{ messages.length }} mensajes de contacto
              </button>
            </div>
          }
        </div>

        @if (activeTab === 'resumen') {
          <!-- Fila superior: 2x2 KPIs interactivos + Dona de progreso -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;margin-bottom:1.5rem;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
              <div (click)="goTo('/admin/mascotas')" class="m3-card" style="display:flex;align-items:center;gap:0.9rem;cursor:pointer;">
                <div style="width:46px;height:46px;border-radius:14px;background:var(--md-sys-color-primary);color:#fff;display:flex;align-items:center;justify-content:center;">
                  <span class="material-symbols-outlined">pets</span>
                </div>
                <div>
                  <div style="font-size:1.5rem;font-weight:800;">{{ availableAnimals }}</div>
                  <div style="font-size:0.8rem;color:var(--md-sys-color-on-surface-variant);">Animales</div>
                </div>
              </div>
              <div (click)="filterStatus = 'Aprobada'; filterType = 'Todos'" class="m3-card" style="display:flex;align-items:center;gap:0.9rem;cursor:pointer;">
                <div style="width:46px;height:46px;border-radius:14px;background:#2e7d32;color:#fff;display:flex;align-items:center;justify-content:center;">
                  <span class="material-symbols-outlined">payments</span>
                </div>
                <div>
                  <div style="font-size:1.5rem;font-weight:800;">\${{ totalApproved }}</div>
                  <div style="font-size:0.8rem;color:var(--md-sys-color-on-surface-variant);">Recaudado</div>
                </div>
              </div>
              <div (click)="filterStatus = 'Pendiente de verificación'; filterType = 'Todos'" class="m3-card" style="display:flex;align-items:center;gap:0.9rem;cursor:pointer;">
                <div style="width:46px;height:46px;border-radius:14px;background:#ed6c02;color:#fff;display:flex;align-items:center;justify-content:center;">
                  <span class="material-symbols-outlined">pending_actions</span>
                </div>
                <div>
                  <div style="font-size:1.5rem;font-weight:800;">{{ pendingCount }}</div>
                  <div style="font-size:0.8rem;color:var(--md-sys-color-on-surface-variant);">Pendientes</div>
                </div>
              </div>
              <div (click)="filterType = 'Apadrinamiento'; filterStatus = 'Todos'" class="m3-card" style="display:flex;align-items:center;gap:0.9rem;cursor:pointer;">
                <div style="width:46px;height:46px;border-radius:14px;background:#c65102;color:#fff;display:flex;align-items:center;justify-content:center;">
                  <span class="material-symbols-outlined">group</span>
                </div>
                <div>
                  <div style="font-size:1.5rem;font-weight:800;">{{ activeSponsors }}</div>
                  <div style="font-size:0.8rem;color:var(--md-sys-color-on-surface-variant);">Padrinos</div>
                </div>
              </div>
            </div>

            <!-- Dona de progreso SVG -->
            <div class="m3-card" style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:1.25rem;">
              <strong style="align-self:flex-start;">Meta de Apadrinamientos</strong>
              <svg width="120" height="120" viewBox="0 0 120 120" style="margin:0.5rem 0;">
                <circle cx="60" cy="60" r="48" fill="none" stroke="var(--md-sys-color-surface-container-high)" stroke-width="12" />
                <circle cx="60" cy="60" r="48" fill="none" stroke="var(--md-sys-color-primary)" stroke-width="12" stroke-dasharray="301" [attr.stroke-dashoffset]="301 - (301 * sponsorPercent) / 100" stroke-linecap="round" transform="rotate(-90 60 60)" />
                <text x="60" y="65" text-anchor="middle" font-size="20" font-weight="800" fill="var(--md-sys-color-on-surface)">{{ sponsorPercent }}%</text>
              </svg>
              <div style="display:flex;gap:1.5rem;background:var(--md-sys-color-primary);color:#fff;padding:0.5rem 1.25rem;border-radius:9999px;">
                <a routerLink="/" style="color:#fff;" title="Ir al sitio"><span class="material-symbols-outlined">home</span></a>
                <a routerLink="/admin/mascotas" style="color:#fff;" title="Animales"><span class="material-symbols-outlined">pets</span></a>
                <button type="button" (click)="refreshAll()" style="background:none;border:none;color:#fff;cursor:pointer;" title="Actualizar datos"><span class="material-symbols-outlined">refresh</span></button>
              </div>
            </div>
          </div>

          <!-- Fila inferior: Resumen Admin interactivo + Gráfico de Área SVG -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;margin-bottom:2rem;">
            <div class="m3-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
              <div style="padding:1.5rem;">
                <h3 style="font-weight:800;">Administrador</h3>
                <p style="color:var(--md-sys-color-on-surface-variant);font-size:0.9rem;">{{ auth.currentUser()?.correo }}</p>
              </div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);background:var(--md-sys-color-primary);color:#fff;text-align:center;padding:0.85rem;">
                <button type="button" (click)="filterType = 'Apadrinamiento'; filterStatus = 'Todos'" style="background:none;border:none;color:#fff;cursor:pointer;">
                  <div style="font-weight:800;">{{ sponsorCount }}</div><small>APADRINAMIENTOS</small>
                </button>
                <button type="button" (click)="filterType = 'Única'; filterStatus = 'Todos'" style="background:none;border:none;color:#fff;cursor:pointer;">
                  <div style="font-weight:800;">{{ uniqueCount }}</div><small>DONACIONES</small>
                </button>
                <button type="button" (click)="goTo('/anuncios')" style="background:none;border:none;color:#fff;cursor:pointer;">
                  <div style="font-weight:800;">{{ siteConfig?.announcements?.length || 0 }}</div><small>ANUNCIOS</small>
                </button>
              </div>
            </div>

            <div class="m3-card">
              <strong style="display:block;margin-bottom:0.75rem;">Tendencia de Aportes (Naranja / Ámbar)</strong>
              <svg viewBox="0 0 300 90" style="width:100%;height:100px;">
                <path d="M0,80 Q60,30 120,55 T240,25 T300,40 L300,90 L0,90 Z" fill="rgba(230,81,0,0.2)" />
                <path d="M0,80 Q60,30 120,55 T240,25 T300,40" fill="none" stroke="#e65100" stroke-width="3" />
              </svg>
            </div>
          </div>

          <!-- Chips de filtro rápido + Tabla de comprobantes -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
            <h2 style="font-size:1.35rem;font-weight:800;margin:0;">Comprobantes Recibidos</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <button type="button" (click)="filterStatus = 'Todos'; filterType = 'Todos'" [class]="filterStatus === 'Todos' && filterType === 'Todos' ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.35rem 0.9rem;font-size:0.8rem;">Todos</button>
              <button type="button" (click)="filterStatus = 'Pendiente de verificación'" [class]="filterStatus === 'Pendiente de verificación' ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.35rem 0.9rem;font-size:0.8rem;">Pendientes</button>
              <button type="button" (click)="filterStatus = 'Aprobada'" [class]="filterStatus === 'Aprobada' ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.35rem 0.9rem;font-size:0.8rem;">Aprobados</button>
              <button type="button" (click)="filterStatus = 'Rechazada'" [class]="filterStatus === 'Rechazada' ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.35rem 0.9rem;font-size:0.8rem;">Rechazados</button>
              <button type="button" (click)="exportDonationsCsv()" class="m3-btn-outlined" style="padding:0.35rem 0.9rem;font-size:0.8rem;">Exportar CSV</button>
            </div>
          </div>

          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead>
                <tr><th>Donante</th><th>Plan / Tipo</th><th>Monto</th><th>Referencia</th><th>Validación Auto</th><th>Estado</th><th>Comprobante</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                @for (d of filteredDonations; track d.id) {
                  <tr>
                    <td style="font-weight:700;">{{ d.donante || 'Anónimo' }}</td>
                    <td>{{ d.plan || d.tipo }}</td>
                    <td style="font-weight:700;">\${{ d.monto }}</td>
                    <td><code>{{ $any(d).numeroComprobante || d.referencia || 'Sin ref.' }}</code></td>
                    <td>
                      @if ($any(d).estadoValidacionAuto === 'valido_preliminar') {
                        <span class="m3-chip m3-chip-success">✅ Único / Sin duplicar</span>
                      } @else {
                        <span class="m3-chip m3-chip-warning">⚠️ Revisar monto/referencia</span>
                      }
                    </td>
                    <td><span class="m3-chip m3-chip-warning">{{ d.estado || 'Pendiente de verificación' }}</span></td>
                    <td>
                      <button type="button" (click)="previewItem = d" class="m3-btn-outlined" style="padding:0.3rem 0.75rem;font-size:0.8rem;">Ver</button>
                    </td>
                    <td style="display:flex;gap:0.5rem;">
                      <button type="button" (click)="changeStatus(d.id!, 'Aprobada')" class="m3-btn-tonal" style="padding:0.3rem 0.8rem;font-size:0.8rem;">Aprobar</button>
                      <button type="button" (click)="changeStatus(d.id!, 'Rechazada')" class="m3-btn-danger">Rechazar</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab === 'cms' && siteConfig) {
          <div class="m3-card" style="display:flex;flex-direction:column;gap:1rem;">
            <h2>Editor Rápido de Inicio</h2>
            <input type="text" [(ngModel)]="siteConfig.heroTitle" placeholder="Título Hero" class="m3-input" />
            <textarea [(ngModel)]="siteConfig.heroSubtitle" rows="2" class="m3-textarea"></textarea>
            <button type="button" (click)="saveSiteConfig()" class="m3-btn-filled" style="align-self:flex-start;">Guardar Cambios</button>
          </div>
        }

        @if (activeTab === 'mensajes') {
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Bandeja de Mensajes de Contacto</h2>
          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead>
                <tr><th>Remitente</th><th>Correo</th><th>Asunto</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                @for (m of messages; track m.id) {
                  <tr>
                    <td style="font-weight:700;">{{ m.nombre }}</td>
                    <td>{{ m.correo }}</td>
                    <td>{{ m.asunto }}</td>
                    <td>
                      <span class="m3-chip" [ngClass]="m.respondido ? 'm3-chip-success' : 'm3-chip-warning'">
                        {{ m.respondido ? 'Respondido' : 'Pendiente' }}
                      </span>
                    </td>
                    <td>
                      <button type="button" (click)="openReplyModal(m)" class="m3-btn-tonal" style="padding:0.35rem 0.85rem;font-size:0.8rem;">
                        Responder
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab === 'auditoria') {
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Auditoría / Actividad</h2>
          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead>
                <tr><th>Administrador</th><th>Acción</th><th>Módulo</th><th>Detalle</th><th>Fecha</th></tr>
              </thead>
              <tbody>
                @for (a of auditLogs; track a['id']) {
                  <tr>
                    <td style="font-weight:700;">{{ a['actorCorreo'] }}</td>
                    <td>{{ a['accion'] }}</td>
                    <td>{{ a['entidad'] }}</td>
                    <td>{{ a['detalle'] || '—' }}</td>
                    <td>{{ a['fecha'] }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      @if (previewItem) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <div class="m3-card" style="max-width:480px;width:100%;text-align:center;">
            <h3 style="margin-bottom:0.5rem;">Comprobante: {{ previewItem.donante || 'Anónimo' }}</h3>
            <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin-bottom:1rem;">
              {{ previewItem.plan || previewItem.tipo }} · \${{ previewItem.monto }}
            </p>
            @if (previewItem.comprobanteData) {
              <img [src]="previewItem.comprobanteData" alt="Comprobante" style="max-width:100%;max-height:320px;border-radius:14px;margin-bottom:1rem;" />
            }
            <button type="button" (click)="previewItem = null" class="m3-btn-filled">Cerrar</button>
          </div>
        </div>
      }

      @if (replyTarget) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <form (ngSubmit)="sendReply()" class="m3-card" style="max-width:520px;width:100%;display:flex;flex-direction:column;gap:0.9rem;">
            <h2 style="font-weight:800;">Responder Mensaje</h2>
            <input type="text" [value]="replyTarget.correo" readonly class="m3-input" />
            <input type="text" [value]="'Re: ' + replyTarget.asunto" readonly class="m3-input" />
            <div style="padding:0.75rem;border-radius:14px;background:var(--md-sys-color-surface-container);font-size:0.88rem;">
              <strong>Mensaje original:</strong> {{ replyTarget.mensaje }}
            </div>
            <textarea [(ngModel)]="replyText" name="replyText" rows="4" placeholder="Escribe tu respuesta..." required class="m3-textarea" style="min-height:100px;border-radius:18px;"></textarea>
            <div style="display:flex;gap:0.65rem;justify-content:flex-end;flex-wrap:wrap;">
              <a [href]="'mailto:' + replyTarget.correo + '?subject=Re: ' + replyTarget.asunto" class="m3-btn-outlined">Abrir en Correo</a>
              <button type="button" (click)="replyTarget = null" class="m3-btn-tonal">Cancelar</button>
              <button type="submit" class="m3-btn-filled">Enviar Respuesta</button>
            </div>
          </form>
        </div>
      }

      @if (toastMessage) {
        <div style="position:fixed;bottom:24px;right:24px;background:#231915;color:#fff;padding:0.85rem 1.5rem;border-radius:9999px;z-index:300;font-weight:600;">
          {{ toastMessage }}
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/admin/dashboard.component.ts
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  activeTab: 'resumen' | 'cms' | 'mensajes' | 'auditoria' = 'resumen';
  auditLogs: Record<string, unknown>[] = [];
  searchTerm = '';
  filterStatus = 'Todos';
  filterType = 'Todos';
  showNotifications = false;
  donations: Donation[] = [];
  animals: Animal[] = [];
  requests: AdoptionRequest[] = [];
  messages: ContactMessage[] = [];
  siteConfig: SiteConfig | null = null;
  previewItem: Donation | null = null;
  replyTarget: ContactMessage | null = null;
  replyText = '';
  toastMessage = '';

  ngOnInit(): void {
    this.loadData();
    this.api.getSiteConfig().subscribe((cfg) => (this.siteConfig = cfg));
  }

  loadData(): void {
    this.api.getDonations().subscribe((d) => (this.donations = d));
    this.api.getAnimals().subscribe((a) => (this.animals = a));
    this.api.getAdoptions().subscribe((r) => (this.requests = r));
    this.api.getContactMessages().subscribe((m) => (this.messages = m));
  }

  refreshAll(): void {
    this.loadData();
    this.toastMessage = 'Datos actualizados desde PostgreSQL';
    setTimeout(() => (this.toastMessage = ''), 2500);
  }

  loadAudit(): void {
    this.api.getAuditLogs().subscribe((logs) => (this.auditLogs = logs));
  }

  /** Exporta los aportes filtrados a CSV UTF-8 con BOM para Excel. */
  exportDonationsCsv(): void {
    const header = 'ID,Donante,Correo,Tipo,Monto,Metodo,Estado,Fecha\n';
    const rows = this.filteredDonations
      .map((d) => `${d.id},"${d.donante || 'Anónimo'}","${d.correo}","${d.plan || d.tipo}",${d.monto},"${d.metodo || 'Transferencia'}","${d.estado || 'Pendiente'}","${d.fecha}"`)
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-aportes-lucky-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  goTo(route: string): void {
    this.router.navigate([route]);
  }

  get filteredDonations(): Donation[] {
    return this.donations.filter((d) => {
      const matchStatus = this.filterStatus === 'Todos' || (d.estado || 'Pendiente de verificación') === this.filterStatus;
      const matchType = this.filterType === 'Todos' || d.tipo === this.filterType;
      const q = this.searchTerm.trim().toLowerCase();
      const matchSearch = !q || (d.donante || '').toLowerCase().includes(q) || (d.plan || d.tipo).toLowerCase().includes(q);
      return matchStatus && matchType && matchSearch;
    });
  }

  changeStatus(id: number, estado: 'Aprobada' | 'Rechazada'): void {
    this.api.updateDonationStatus(id, estado).subscribe(() => {
      this.loadData();
      this.toastMessage = `Comprobante ${estado}`;
      setTimeout(() => (this.toastMessage = ''), 3000);
    });
  }

  openReplyModal(msg: ContactMessage): void {
    this.replyTarget = msg;
    this.replyText = msg.respuestaAdmin || '';
  }

  sendReply(): void {
    if (!this.replyTarget?.id || !this.replyText.trim()) return;
    this.api.replyContactMessage(this.replyTarget.id, this.replyText).subscribe(() => {
      this.replyTarget = null;
      this.replyText = '';
      this.loadData();
      this.toastMessage = 'Respuesta guardada en el sistema';
      setTimeout(() => (this.toastMessage = ''), 3000);
    });
  }

  saveSiteConfig(): void {
    if (!this.siteConfig) return;
    this.api.updateSiteConfig(this.siteConfig).subscribe(() => {
      this.toastMessage = 'Cambios guardados en PostgreSQL';
      setTimeout(() => (this.toastMessage = ''), 3000);
    });
  }

  get totalApproved(): number {
    return this.donations.filter((d) => d.estado === 'Aprobada').reduce((s, d) => s + Number(d.monto), 0);
  }
  get pendingCount(): number {
    return this.donations.filter((d) => d.estado === 'Pendiente de verificación').length;
  }
  get activeSponsors(): number {
    return this.donations.filter((d) => d.tipo === 'Apadrinamiento' && d.estado === 'Aprobada').length;
  }
  get availableAnimals(): number {
    return this.animals.filter((a) => a.estado === 'Disponible').length;
  }
  get sponsorCount(): number {
    return this.donations.filter((d) => d.tipo === 'Apadrinamiento').length;
  }
  get uniqueCount(): number {
    return this.donations.filter((d) => d.tipo === 'Única').length;
  }
  get sponsorPercent(): number {
    if (this.donations.length === 0) return 0;
    return Math.round((this.sponsorCount / this.donations.length) * 100);
  }
}
