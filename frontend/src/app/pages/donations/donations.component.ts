/**
 * Página de Donaciones con QR visible de inmediato, transferencia bancaria y subida de comprobante.
 * Conecta con POST /api/donations en NestJS con estado inicial 'Pendiente de verificación'.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-donations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="m3-page">
      <h1 style="margin-bottom:0.5rem;">Haz una Donación</h1>
      <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:2rem;">
        Escanea el código QR o realiza una transferencia bancaria y sube tu comprobante.
      </p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;">
        <!-- QR inmediato y datos bancarios -->
        <section class="m3-card">
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Pago por QR o Transferencia</h2>
          <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:1.25rem;">
            <img src="assets/qr-transferencia.svg" alt="Código QR Fundación Lucky" style="width:200px;height:200px;border-radius:16px;" />
            <small style="color:var(--md-sys-color-on-surface-variant);margin-top:0.5rem;">
              Puedes reemplazar <code>assets/qr-transferencia.svg</code> por tu QR real
            </small>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.65rem;font-size:0.92rem;">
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

        <!-- Formulario de comprobante -->
        <section class="m3-card">
          <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Subir Comprobante</h2>
          <form (ngSubmit)="submitDonation()" style="display:flex;flex-direction:column;gap:0.95rem;">
            <input type="text" [(ngModel)]="donante" name="donante" placeholder="Tu nombre completo" required class="m3-input" />
            <input type="email" [(ngModel)]="correo" name="correo" placeholder="Tu correo electrónico" required class="m3-input" />
            <input type="number" [(ngModel)]="monto" name="monto" placeholder="Monto (USD)" min="1" required class="m3-input" />
            <input type="text" [(ngModel)]="referencia" name="referencia" placeholder="Número de referencia" required class="m3-input" />
            <textarea [(ngModel)]="mensaje" name="mensaje" rows="2" placeholder="Mensaje opcional" class="m3-textarea"></textarea>
            <label style="border:2px dashed var(--md-sys-color-outline);border-radius:16px;padding:1rem;text-align:center;cursor:pointer;background:var(--md-sys-color-surface);">
              <input type="file" (change)="onFileSelected($event)" accept=".jpg,.jpeg,.png,.webp,.pdf" style="display:none;" />
              <span style="font-weight:600;color:var(--md-sys-color-primary);">
                {{ comprobanteNombre || 'Seleccionar comprobante (.jpg, .png, .webp, .pdf)' }}
              </span>
            </label>
            <button type="submit" class="m3-btn-filled" style="width:100%;">Enviar Donación y Comprobante</button>
            <button type="button" (click)="payWithPayPal()" class="m3-btn-tonal" style="width:100%;background:#003087;color:#ffffff;">
              Donar \${{ monto }} con PayPal
            </button>
          </form>
          @if (successMessage) {
            <p class="m3-chip m3-chip-success" style="margin-top:1rem;">{{ successMessage }}</p>
          }
        </section>
      </div>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/donations/donations.component.ts
export class DonationsComponent {
  private readonly api = inject(ApiService);
  donante = '';
  correo = '';
  monto = 20;
  referencia = '';
  mensaje = '';
  comprobanteNombre = '';
  comprobanteData = '';
  copiedText = '';
  successMessage = '';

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

  submitDonation(): void {
    this.api
      .createDonation({
        donante: this.donante,
        correo: this.correo,
        monto: this.monto,
        tipo: 'Única',
        referencia: this.referencia,
        comprobanteNombre: this.comprobanteNombre || 'comprobante-adjunto',
        comprobanteData: this.comprobanteData,
        mensaje: this.mensaje,
      })
      .subscribe({
        next: () => {
          this.successMessage = '¡Gracias! Comprobante registrado (Pendiente de verificación).';
          this.donante = '';
          this.correo = '';
          this.referencia = '';
          this.mensaje = '';
          this.comprobanteNombre = '';
          this.comprobanteData = '';
        },
      });
  }

  /** Registra la donación por PayPal en NestJS y abre el enlace PayPal.me. */
  payWithPayPal(): void {
    const txId = `PAYPAL-${Date.now()}`;
    this.api
      .createDonation({
        donante: this.donante || 'Donante PayPal',
        correo: this.correo || 'paypal@lucky.org',
        monto: this.monto,
        tipo: 'Única',
        metodo: 'PayPal',
        referencia: txId,
        comprobanteNombre: 'Transacción PayPal',
        mensaje: this.mensaje,
      })
      .subscribe({
        next: () => {
          this.successMessage = `Donación PayPal registrada (${txId}). Redirigiendo a PayPal...`;
          window.open(`${environment.paypalMeUrl}/${this.monto}`, '_blank');
        },
      });
  }
}
