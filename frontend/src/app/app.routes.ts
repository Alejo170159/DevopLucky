/**
 * Configuración de rutas de la aplicación Angular.
 * Mapea cada vista migrada desde los HTML estáticos a su componente correspondiente.
 */
// Importa el tipo Routes desde el enrutador de Angular
import { Routes } from '@angular/router';
// Importa el componente de la página de inicio
import { HomeComponent } from './pages/home/home.component';
// Importa el componente del catálogo de animales
import { CatalogComponent } from './pages/catalog/catalog.component';
// Importa el componente de detalle de animal y solicitud de adopción
import { DetailComponent } from './pages/detail/detail.component';
// Importa el componente de inicio de sesión
import { LoginComponent } from './pages/auth/login.component';
// Importa el componente de registro de usuarios
import { RegisterComponent } from './pages/auth/register.component';
// Importa el componente de perfil de usuario
import { ProfileComponent } from './pages/profile/profile.component';
// Importa el componente de donaciones únicas
import { DonationsComponent } from './pages/donations/donations.component';
// Importa el componente de apadrinamiento mensual
import { SponsorshipComponent } from './pages/sponsorship/sponsorship.component';
// Importa el componente del blog informativo
import { BlogComponent } from './pages/blog/blog.component';
// Importa el componente de historias de éxito
import { StoriesComponent } from './pages/stories/stories.component';
// Importa el componente de contacto y voluntariado
import { ContactComponent } from './pages/contact/contact.component';
// Importa el componente administrador de gestión de mascotas
import { ManagePetsComponent } from './pages/admin/manage-pets.component';
// Importa el componente administrador para registrar un nuevo animal
import { AddAnimalComponent } from './pages/admin/add-animal.component';
// Importa el componente administrador de solicitudes de adopción
import { RequestsComponent } from './pages/admin/requests.component';
// Importa el componente administrador de reportes y estadísticas
import { ReportsComponent } from './pages/admin/reports.component';
import { AdminDashboardComponent } from './pages/admin/dashboard.component';
import { AnnouncementsComponent } from './pages/announcements/announcements.component';
// Importa el guard de administrador para proteger las rutas /admin/*
import { adminGuard } from './core/guards/admin.guard';

// Exporta el arreglo de rutas de la aplicación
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
