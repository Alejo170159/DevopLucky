/**
 * Servicio HTTP centralizado para consumir los endpoints del backend en NestJS.
 * Utiliza HttpClient y la URL base definida en environment.ts.
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdoptionRequest,
  Animal,
  AuthResponse,
  BlogPost,
  ContactMessage,
  Donation,
  NotificationItem,
  SiteConfig,
} from '../models/animal.model';

@Injectable({
  providedIn: 'root',
})
// Aquí defino la clase principal de frontend/src/app/core/services/api.service.ts
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /** Obtiene la lista completa de animales del refugio. */
  getAnimals(): Observable<Animal[]> {
    return this.http.get<Animal[]>(`${this.baseUrl}/animals`);
  }

  /** Obtiene el detalle de un animal específico por su ID. */
  getAnimalById(id: number): Observable<Animal> {
    return this.http.get<Animal>(`${this.baseUrl}/animals/${id}`);
  }

  /** Registra un nuevo animal en el catálogo. */
  createAnimal(animal: Omit<Animal, 'id'>): Observable<Animal> {
    return this.http.post<Animal>(`${this.baseUrl}/animals`, animal);
  }

  /** Elimina un animal del catálogo por su ID. */
  deleteAnimal(id: number): Observable<{ deleted: boolean; id: number }> {
    return this.http.delete<{ deleted: boolean; id: number }>(
      `${this.baseUrl}/animals/${id}`,
    );
  }

  /** Obtiene todas las solicitudes de adopción. */
  getAdoptions(): Observable<AdoptionRequest[]> {
    return this.http.get<AdoptionRequest[]>(`${this.baseUrl}/adoptions`);
  }

  /** Envía una nueva solicitud de adopción. */
  createAdoption(payload: AdoptionRequest): Observable<AdoptionRequest> {
    return this.http.post<AdoptionRequest>(
      `${this.baseUrl}/adoptions`,
      payload,
    );
  }

  /** Actualiza el estado y comentario de una solicitud de adopción (solo admin). */
  updateAdoption(
    id: number,
    estado: 'Pendiente' | 'Aceptada' | 'Rechazada',
    comentarioAdmin?: string,
  ): Observable<AdoptionRequest> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.patch<AdoptionRequest>(
      `${this.baseUrl}/adoptions/${id}`,
      { estado, comentarioAdmin },
      { headers },
    );
  }

  /** Elimina una solicitud de adopción (solo admin). */
  deleteAdoption(id: number): Observable<{ deleted: boolean; id: number }> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.delete<{ deleted: boolean; id: number }>(
      `${this.baseUrl}/adoptions/${id}`,
      { headers },
    );
  }

  /** Obtiene el historial de donaciones y apadrinamientos. */
  getDonations(): Observable<Donation[]> {
    return this.http.get<Donation[]>(`${this.baseUrl}/donations`);
  }

  /** Registra una nueva donación o apadrinamiento. */
  createDonation(payload: Donation): Observable<Donation> {
    return this.http.post<Donation>(`${this.baseUrl}/donations`, payload);
  }

  /** Actualiza el estado de verificación de una donación (Aprobada / Rechazada). */
  updateDonationStatus(
    id: number,
    estado: 'Aprobada' | 'Rechazada',
  ): Observable<Donation> {
    return this.http.patch<Donation>(
      `${this.baseUrl}/donations/${id}/status`,
      { estado },
    );
  }

  /** Obtiene las entradas del blog e historias de éxito. */
  getBlogPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.baseUrl}/blog`);
  }

  /** Envía un mensaje de contacto. */
  sendContactMessage(payload: ContactMessage): Observable<ContactMessage> {
    return this.http.post<ContactMessage>(`${this.baseUrl}/contact`, payload);
  }

  /** Obtiene los mensajes de contacto recibidos (panel admin). */
  getContactMessages(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>(`${this.baseUrl}/contact`);
  }

  /** Envía una respuesta del administrador a un mensaje de contacto (solo admin). */
  replyContactMessage(id: number, respuesta: string): Observable<ContactMessage> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.post<ContactMessage>(
      `${this.baseUrl}/contact/${id}/reply`,
      { respuesta },
      { headers },
    );
  }

  /** Inicia sesión de usuario (modo mock). */
  login(correo: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, {
      correo,
      password,
    });
  }

  /** Registra un nuevo usuario (modo mock). */
  register(
    nombre: string,
    correo: string,
    password: string,
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, {
      nombre,
      correo,
      password,
    });
  }

  /** Obtiene la configuración editable del sitio (CMS). */
  getSiteConfig(): Observable<SiteConfig> {
    return this.http.get<SiteConfig>(`${this.baseUrl}/site-config`);
  }

  /** Actualiza la configuración editable del sitio desde el panel Admin. */
  updateSiteConfig(payload: Partial<SiteConfig>): Observable<SiteConfig> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.patch<SiteConfig>(`${this.baseUrl}/site-config`, payload, {
      headers,
    });
  }

  /** Obtiene las notificaciones internas del usuario autenticado. */
  getMyNotifications(correo: string): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(
      `${this.baseUrl}/notifications?correo=${encodeURIComponent(correo)}`,
    );
  }

  /** Marca una notificación como leída. */
  markNotificationRead(id: number, correo: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/notifications/${id}/read`, { correo });
  }

  /** Marca todas las notificaciones del usuario como leídas. */
  markAllNotificationsRead(correo: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/notifications/read-all`, { correo });
  }

  /** Elimina una notificación del usuario. */
  deleteNotification(id: number, correo: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/notifications/${id}?correo=${encodeURIComponent(correo)}`,
    );
  }

  /** Obtiene los datos completos del perfil del usuario. */
  getProfile(correo: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.baseUrl}/auth/perfil?correo=${encodeURIComponent(correo)}`,
    );
  }

  /** Actualiza los datos personales del perfil del usuario en PostgreSQL. */
  updateProfile(payload: Record<string, unknown>): Observable<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>(`${this.baseUrl}/auth/perfil`, payload);
  }

  /** Cambia la contraseña del usuario verificando la actual. */
  changePassword(payload: { correo: string; currentPassword: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/auth/cambiar-password`, payload);
  }

  /** Obtiene los logs de auditoría administrativa (solo admin). */
  getAuditLogs(): Observable<Record<string, unknown>[]> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.get<Record<string, unknown>[]>(`${this.baseUrl}/audit`, { headers });
  }

  /** Sube una imagen al servidor NestJS (backend/uploads/) y retorna su URL pública. */
  uploadImage(filename: string, dataUrl: string): Observable<{ url: string }> {
    const headers = new HttpHeaders({
      Authorization: 'Bearer mock-jwt-token-lucky-admin-2026',
    });
    return this.http.post<{ url: string }>(
      `${this.baseUrl}/site-config/upload`,
      { filename, dataUrl },
      { headers },
    );
  }
}
