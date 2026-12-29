/**
 * Página de Planes de Apadrinamiento desde $10/mes con Material 3 Expressive.
 * Incluye planes predefinidos ($10, $25, $50), monto personalizado (>= $10),
 * datos de transferencia bancaria copiables, QR inmediato y subida de comprobante.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-sponsorship',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="m3-page">
      <h1 style="margin-bottom:0.5rem;">Planes de Apadrinamiento</h1>
      <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:2rem;">
        Elige un plan mensual desde <strong>$10 USD</strong> y transforma la vida de un peludo rescatado.
      </p>

      <!-- Tarjetas de planes de apadrinamiento -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.25rem;margin-bottom:2.25rem;">
        @for (plan of plans; track plan.name) {
          <div
            class="m3-card"
            (click)="selectPlan(plan.name, plan.amount)"
            [style.border]="selectedPlan === plan.name ? '2px solid var(--md-sys-color-primary)' : '1px solid var(--md-sys-color-outline-variant)'"
            [style.background]="selectedPlan === plan.name ? 'var(--md-sys-color-secondary-container)' : 'var(--md-sys-color-surface-container-low)'"
            style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;"
          >
            <div>
              <span class="m3-chip m3-chip-warning" style="margin-bottom:0.75rem;">{{ plan.badge }}</span>
              <h3 style="font-size:1.2rem;font-weight:800;margin-bottom:0.35rem;">{{ plan.name }}</h3>
              <p style="font-size:1.75rem;font-weight:800;color:var(--md-sys-color-primary);margin-bottom:0.75rem;">
                \${{ plan.amount }} <span style="font-size:0.9rem;font-weight:500;color:var(--md-sys-color-on-surface-variant);">/mes</span>
              </p>
              <p style="font-size:0.92rem;color:var(--md-sys-color-on-surface-variant);margin-bottom:1rem;">{{ plan.desc }}</p>
            </div>
            <button type="button" class="m3-btn-tonal" style="width:100%;">
              {{ selectedPlan === plan.name ? 'Plan Seleccionado' : 'Elegir Plan' }}
            </button>
          </div>
        }
      </div>

      <!-- Sección de transferencia bancaria + QR + subida de comprobante -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;">
        <section class="m3-card">
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Transferencia Bancaria y QR</h2>
          <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:1.25rem;">
            <img src="assets/qr-transferencia.svg" alt="QR Transferencia" style="width:180px;height:180px;border-radius:16px;" />
            <small style="color:var(--md-sys-color-on-surface-variant);margin-top:0.5rem;">Escanea el QR o copia los datos bancarios</small>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.6rem;font-size:0.92rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span><strong>Banco:</strong> Banco Pichincha</span>
              <button type="button" (click)="copyText('Banco Pichincha')" class="m3-btn-outlined" style="padding:0.25rem 0.75rem;font-size:0.8rem;">Copiar</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span><strong>Cuenta Ahorros:</strong> 2204589123</span>
              <button type="button" (click)="copyText('2204589123')" class="m3-btn-outlined" style="padding:0.25rem 0.75rem;font-size:0.8rem;">Copiar</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span><strong>Titular:</strong> Fundación Lucky</span>
              <button type="button" (click)="copyText('Fundación Lucky')" class="m3-btn-outlined" style="padding:0.25rem 0.75rem;font-size:0.8rem;">Copiar</button>
            </div>
          </div>
          @if (copiedText) {
            <p class="m3-chip m3-chip-success" style="margin-top:0.75rem;">Copiado: {{ copiedText }}</p>
          }
        </section>

        <section class="m3-card">
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Confirmar Apadrinamiento</h2>
          <form (ngSubmit)="submitSponsorship()" style="display:flex;flex-direction:column;gap:0.9rem;">
            <input type="text" [(ngModel)]="donante" name="donante" placeholder="Tu nombre completo" required class="m3-input" />
            <input type="email" [(ngModel)]="correo" name="correo" placeholder="Tu correo electrónico" required class="m3-input" />
            <input type="number" [(ngModel)]="monto" name="monto" placeholder="Monto mensual (mínimo $10)" min="10" required class="m3-input" />
            <input type="text" [(ngModel)]="referencia" name="referencia" placeholder="N° de comprobante / referencia bancaria (obligatorio)" required class="m3-input" />
            <label style="border:2px dashed var(--md-sys-color-outline);border-radius:16px;padding:1rem;text-align:center;cursor:pointer;background:var(--md-sys-color-surface);">
              <input type="file" (change)="onFileSelected($event)" accept=".jpg,.jpeg,.png,.webp,.pdf" style="display:none;" />
              <span style="font-weight:600;color:var(--md-sys-color-primary);">
                {{ comprobanteNombre || 'Subir comprobante (.jpg, .png, .webp, .pdf)' }}
              </span>
            </label>
            <button type="submit" [disabled]="submitting" class="m3-btn-filled" style="width:100%;display:inline-flex;align-items:center;justify-content:center;gap:0.45rem;">
              @if (submitting) {
                <span class="m3-btn-spinner"></span>
              }
              <span>{{ submitting ? 'Validando comprobante...' : 'Confirmar Apadrinamiento' }}</span>
            </button>
            <button type="button" (click)="payWithPayPal()" class="m3-btn-tonal" style="width:100%;background:#003087;color:#ffffff;">
              Pagar \${{ monto }} con PayPal
            </button>
          </form>
          @if (successMessage) {
            <p class="m3-chip m3-chip-success" style="margin-top:1rem;">{{ successMessage }}</p>
          }
          @if (errorMessage) {
            <p class="m3-chip m3-chip-warning" style="margin-top:1rem;color:#ba1a1a;">{{ errorMessage }}</p>
          }
        </section>
      </div>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/sponsorship/sponsorship.component.ts
export class SponsorshipComponent {
  private readonly api = inject(ApiService);

  readonly plans = [
    { name: 'Plan Huella Amiga', amount: 10, badge: 'Básico', desc: 'Alimentación básica y seguimiento mensual.' },
    { name: 'Plan Cuidado Integral', amount: 25, badge: 'Popular', desc: 'Alimentación, vitaminas, desparasitación y fotos de progreso.' },
    { name: 'Plan Héroe Completo', amount: 50, badge: 'Total', desc: 'Cobertura total, controles veterinarios, vacunas y visitas.' },
  ];

  selectedPlan = 'Plan Huella Amiga';
  donante = '';
  correo = '';
  monto = 10;
  referencia = '';
  comprobanteNombre = '';
  comprobanteData = '';
  submitting = false;
  errorMessage = '';
  copiedText = '';
  successMessage = '';

  selectPlan(name: string, amount: number): void {
    this.selectedPlan = name;
    this.monto = amount;
  }

  copyText(text: string): void {
    navigator.clipboard?.writeText(text);
    this.copiedText = text;
    setTimeout(() => (this.copiedText = ''), 2000);
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.comprobanteNombre = file.name;
    const reader = new FileReader();
    reader.onload = () => (this.comprobanteData = String(reader.result ?? ''));
    reader.readAsDataURL(file);
  }

  submitSponsorship(): void {
    if (this.monto < 10) return;
    this.submitting = true;
    this.api
      .createDonation({
        donante: this.donante,
        correo: this.correo,
        monto: this.monto,
        tipo: 'Apadrinamiento',
        plan: `${this.selectedPlan} ($${this.monto}/mes)`,
        referencia: this.referencia,
        numeroComprobante: this.referencia,
        comprobanteNombre: this.comprobanteNombre || 'comprobante-adjunto',
        comprobanteData: this.comprobanteData,
      } as any)
      .subscribe({
        next: () => {
          this.submitting = false;
          this.successMessage = '¡Comprobante validado! Estado: Pendiente de verificación bancaria.';
          this.donante = '';
          this.correo = '';
          this.referencia = '';
          this.comprobanteNombre = '';
          this.comprobanteData = '';
        },
        error: (err) => {
          this.submitting = false;
          this.errorMessage = err?.error?.message || 'No pudimos registrar el comprobante. Verifica los datos e intenta nuevamente.';
        },
      });
  }

  /** Registra el apadrinamiento por PayPal en NestJS y abre el enlace PayPal.me. */
  payWithPayPal(): void {
    if (this.monto < 10) return;
    const txId = `PAYPAL-${Date.now()}`;
    this.api
      .createDonation({
        donante: this.donante || 'Padrino PayPal',
        correo: this.correo || 'paypal@lucky.org',
        monto: this.monto,
        tipo: 'Apadrinamiento',
        metodo: 'PayPal',
        plan: `${this.selectedPlan} ($${this.monto}/mes)`,
        referencia: txId,
        comprobanteNombre: 'Transacción PayPal',
      })
      .subscribe({
        next: () => {
          this.successMessage = `Pago PayPal registrado (${txId}). Redirigiendo a PayPal...`;
          window.open(`${environment.paypalMeUrl}/${this.monto}`, '_blank');
        },
      });
  }
}
