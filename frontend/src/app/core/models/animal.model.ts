/**
 * Modelos e interfaces TypeScript compartidos en el frontend Angular.
 * Reflejan las estructuras de datos retornadas por la API de NestJS.
 */

export interface Animal {
  id: number;
  nombre: string;
  especie: 'Perro' | 'Gato' | 'Otro';
  raza: string;
  edad: string;
  tamano: 'Pequeño' | 'Mediano' | 'Grande';
  estado: 'Disponible' | 'Adoptado' | 'En tratamiento';
  descripcion: string;
  imagen: string;
}

export interface AdoptionRequest {
  id?: number;
  animalId: number;
  animalNombre: string;
  solicitante: string;
  correo: string;
  telefono: string;
  estado?: 'Pendiente' | 'Aceptada' | 'Aprobada' | 'Rechazada';
  comentarioAdmin?: string;
  fechaRevision?: string;
  fecha?: string;
}

export interface Donation {
  id?: number;
  donante: string;
  correo: string;
  monto: number;
  tipo: 'Única' | 'Apadrinamiento';
  metodo?: 'Transferencia' | 'QR' | 'PayPal';
  plan?: string;
  referencia?: string;
  comprobanteNombre?: string;
  comprobanteData?: string;
  mensaje?: string;
  estado?: 'Pendiente de verificación' | 'Aprobada' | 'Rechazada';
  fecha?: string;
}

export interface BlogPost {
  id: number;
  titulo: string;
  resumen: string;
  categoria: 'Blog' | 'Historia';
  fecha: string;
  imagen: string;
}

export interface ContactMessage {
  id?: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  leido?: boolean;
  respondido?: boolean;
  respuestaAdmin?: string;
  fechaRespuesta?: string;
  fecha?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: {
    id: number;
    nombre: string;
    correo: string;
    rol: 'admin' | 'usuario';
  };
  token: string;
}

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  storyTitle: string;
  storyText: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  qrImageUrl: string;
  paypalMeUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactSchedule?: string;
  contactCity?: string;
  contactBannerUrl?: string;
  footerText: string;
  impactCards?: { id: number; value: string; label: string }[];
  sponsorshipPlans?: { id: number; name: string; amount: number; badge: string; desc: string; active: boolean }[];
  announcements?: { id: number; titulo: string; categoria: string; fecha: string; ubicacion: string; descripcion: string }[];
  blogPosts?: { id: number; titulo: string; categoria: string; fecha: string; resumen: string }[];
}

export interface NotificationItem {
  id: number;
  usuarioCorreo: string;
  tipo: 'adopcion' | 'apadrinamiento' | 'donacion' | 'contacto' | 'sistema';
  titulo: string;
  mensaje: string;
  leida: boolean;
  referenciaId?: number;
  fechaCreacion: string;
}
