/**
 * Widget flotante "Asistente Lucky" (Chatbot) con Material Design 3 Expressive.
 * Incluye encabezado con estado "En línea • Respuestas rápidas", botón de cerrar,
 * burbujas de conversación (usuario en naranja, asistente en crema/oscuro) y navegación real.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-lucky-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <button
      type="button"
      (click)="open = !open"
      class="m3-btn-filled"
      style="position:fixed;bottom:24px;right:24px;width:58px;height:58px;padding:0;border-radius:9999px;z-index:220;box-shadow:0 8px 24px rgba(230,81,0,0.35);"
      aria-label="Abrir Asistente Lucky"
    >
      <span class="material-symbols-outlined" style="font-size:26px;">{{ open ? 'close' : 'pets' }}</span>
    </button>

    @if (open) {
      <div
        class="m3-card"
        style="position:fixed;bottom:94px;right:24px;width:min(360px,calc(100vw - 32px));z-index:220;border-radius:26px;padding:0;overflow:hidden;box-shadow:0 16px 40px rgba(35,25,21,0.24);"
      >
        <!-- Encabezado con estado en línea y botón cerrar -->
        <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem 1.25rem;background:var(--md-sys-color-primary);color:#fff;">
          <div style="display:flex;align-items:center;gap:0.6rem;">
            <span class="material-symbols-outlined">pets</span>
            <div>
              <div style="font-weight:800;font-size:0.95rem;">Asistente Lucky</div>
              <div style="font-size:0.74rem;opacity:0.9;">● En línea • Respuestas rápidas</div>
            </div>
          </div>
          <button type="button" (click)="open = false" style="background:none;border:none;color:#fff;cursor:pointer;">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div style="padding:1rem 1.15rem;max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:0.65rem;">
          <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin:0;">
            ¿Cómo deseas ayudar hoy?
          </p>

          <div style="display:flex;flex-direction:column;gap:0.45rem;">
            <button type="button" (click)="goTo('/catalogo')" class="m3-btn-tonal" style="justify-content:flex-start;padding:0.55rem 1rem;font-size:0.86rem;">
              <span class="material-symbols-outlined" style="font-size:18px;">pets</span><span>Adoptar un peludo</span>
            </button>
            <button type="button" (click)="goTo('/apadrinamiento')" class="m3-btn-tonal" style="justify-content:flex-start;padding:0.55rem 1rem;font-size:0.86rem;">
              <span class="material-symbols-outlined" style="font-size:18px;">favorite</span><span>Apadrinar mensualmente ($10+)</span>
            </button>
            <button type="button" (click)="goTo('/donaciones')" class="m3-btn-tonal" style="justify-content:flex-start;padding:0.55rem 1rem;font-size:0.86rem;">
              <span class="material-symbols-outlined" style="font-size:18px;">volunteer_activism</span><span>Realizar una donación</span>
            </button>
            <button type="button" (click)="goTo('/contacto')" class="m3-btn-tonal" style="justify-content:flex-start;padding:0.55rem 1rem;font-size:0.86rem;">
              <span class="material-symbols-outlined" style="font-size:18px;">location_on</span><span>Contactar al refugio</span>
            </button>
          </div>
          @if (messages.length > 0) {
            <button type="button" (click)="messages = []" class="m3-btn-outlined" style="align-self:flex-end;padding:0.2rem 0.65rem;font-size:0.74rem;">Limpiar chat</button>
          }

          <!-- Burbujas de conversación -->
          @for (msg of messages; track $index) {
            <div
              [style.align-self]="msg.sender === 'user' ? 'flex-end' : 'flex-start'"
              [style.background]="msg.sender === 'user' ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-surface-container)'"
              [style.color]="msg.sender === 'user' ? '#ffffff' : 'var(--md-sys-color-on-surface)'"
              style="padding:0.6rem 0.9rem;border-radius:16px;font-size:0.84rem;max-width:85%;"
            >
              {{ msg.text }}
            </div>
          }
        </div>

        <form (ngSubmit)="askQuestion()" style="display:flex;gap:0.45rem;padding:0.85rem 1.15rem;border-top:1px solid var(--md-sys-color-outline-variant);">
          <input type="text" [(ngModel)]="question" name="question" placeholder="Pregunta rápida (ej. horarios)..." class="m3-input" style="padding:0.55rem 0.9rem;font-size:0.85rem;" />
          <button type="submit" class="m3-btn-filled" style="padding:0.55rem 0.95rem;">→</button>
        </form>
      </div>
    }
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/lucky-assistant/lucky-assistant.component.ts
export class LuckyAssistantComponent {
  private readonly router = inject(Router);
  open = false;
  question = '';
  messages: ChatMessage[] = [];

  goTo(route: string): void {
    this.open = false;
    this.router.navigate([route]);
  }

  askQuestion(): void {
    const clean = this.question.trim();
    if (!clean) return;
    this.messages.push({ sender: 'user', text: clean });
    const q = clean.toLowerCase();
    let reply = 'Estamos en Quito, Ecuador. Escríbenos desde Contacto o explora nuestras secciones.';
    if (q.includes('horario')) {
      reply = 'Atendemos de lunes a sábado de 09:00 a 17:00 en nuestra sede de Quito.';
    } else if (q.includes('requisito') || q.includes('adoptar')) {
      reply = 'Requisitos: ser mayor de edad, llenar la solicitud en Animales y compromiso de cuidado.';
    } else if (q.includes('pago') || q.includes('donar') || q.includes('paypal') || q.includes('qr')) {
      reply = 'Aceptamos Transferencia Bancaria, Código QR y PayPal desde $10 en Apadrinar y Donar.';
    } else if (q.includes('voluntario')) {
      reply = 'Puedes unirte a nuestros paseos de sábado revisando la pestaña Anuncios.';
    }
    this.messages.push({ sender: 'bot', text: reply });
    this.question = '';
  }
}
