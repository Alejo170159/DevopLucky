/**
 * Configuración de rutas de la aplicación Angular.
 * Mapea cada vista migrada desde los HTML estáticos a su componente correspondiente.
 */
// Aquí importo el tipo Routes desde el enrutador de Angular
import { Routes } from '@angular/router';
// Aquí importo el componente de la página de inicio
import { HomeComponent } from './pages/home/home.component';
// Aquí importo el componente del catálogo de animales
import { CatalogComponent } from './pages/catalog/catalog.component';
// Aquí importo el componente de detalle de animal y solicitud de adopción
import { DetailComponent } from './pages/detail/detail.component';
// Aquí importo el componente de inicio de sesión
import { LoginComponent } from './pages/auth/login.component';
// Aquí importo el componente de registro de usuarios
import { RegisterComponent } from './pages/auth/register.component';
// Aquí importo el componente de perfil de usuario
import { ProfileComponent } from './pages/profile/profile.component';
// Aquí importo el componente de donaciones únicas
import { DonationsComponent } from './pages/donations/donations.component';
// Aquí importo el componente de apadrinamiento mensual
import { SponsorshipComponent } from './pages/sponsorship/sponsorship.component';
// Aquí importo el componente del blog informativo
import { BlogComponent } from './pages/blog/blog.component';
// Aquí importo el componente de historias de éxito
import { StoriesComponent } from './pages/stories/stories.component';
// Aquí importo el componente de contacto y voluntariado
import { ContactComponent } from './pages/contact/contact.component';
// Aquí importo el componente administrador de gestión de mascotas
import { ManagePetsComponent } from './pages/admin/manage-pets.component';
// Aquí importo el componente administrador para registrar un nuevo animal
import { AddAnimalComponent } from './pages/admin/add-animal.component';
// Aquí importo el componente administrador de solicitudes de adopción
import { RequestsComponent } from './pages/admin/requests.component';
// Aquí importo el componente administrador de reportes y estadísticas
import { ReportsComponent } from './pages/admin/reports.component';
import { AdminDashboardComponent } from './pages/admin/dashboard.component';
import { AnnouncementsComponent } from './pages/announcements/announcements.component';
// Aquí importo el guard de administrador para proteger las rutas /admin/*
import { adminGuard } from './core/guards/admin.guard';

// Aquí exporto el arreglo de rutas de la aplicación
export const routes: Routes = [
  // Ruta raíz que carga la página de inicio
  { path: '', component: HomeComponent },
  // Ruta del catálogo de animales en adopción
  { path: 'catalogo', component: CatalogComponent },
  // Ruta dinámica para ver el detalle de un animal según su ID
  { path: 'animal/:id', component: DetailComponent },
  // Ruta del formulario de inicio de sesión
  { path: 'login', component: LoginComponent },
  // Ruta del formulario de registro de usuario
  { path: 'registro', component: RegisterComponent },
  // Ruta del perfil personal del usuario
  { path: 'perfil', component: ProfileComponent },
  // Ruta del formulario de donaciones
  { path: 'donaciones', component: DonationsComponent },
  // Ruta del formulario de apadrinamiento mensual
  { path: 'apadrinamiento', component: SponsorshipComponent },
  // Ruta del blog de bienestar animal
  { path: 'blog', component: BlogComponent },
  // Ruta de anuncios y jornadas del refugio
  { path: 'anuncios', component: AnnouncementsComponent },
  // Ruta de historias de éxito
  { path: 'historias', component: StoriesComponent },
  // Ruta del formulario de contacto
  { path: 'contacto', component: ContactComponent },
  // Ruta principal del Dashboard administrativo (protegida por adminGuard)
  { path: 'admin', component: AdminDashboardComponent, canActivate: [adminGuard] },
  // Ruta del panel administrador de mascotas (protegida por adminGuard)
  { path: 'admin/mascotas', component: ManagePetsComponent, canActivate: [adminGuard] },
  // Ruta del formulario administrador para agregar un animal (protegida por adminGuard)
  { path: 'admin/agregar-animal', component: AddAnimalComponent, canActivate: [adminGuard] },
  // Ruta del panel administrador de solicitudes de adopción (protegida por adminGuard)
  { path: 'admin/solicitudes', component: RequestsComponent, canActivate: [adminGuard] },
  // Ruta del panel administrador de reportes (protegida por adminGuard)
  { path: 'admin/reportes', component: ReportsComponent, canActivate: [adminGuard] },
  // Ruta comodín que redirige cualquier URL desconocida al inicio
  { path: '**', redirectTo: '' },
// Cierre del arreglo de rutas
];
