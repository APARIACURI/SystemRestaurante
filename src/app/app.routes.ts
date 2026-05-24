import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Carta } from './pages/carta/carta';
import { Reserva } from './pages/reserva/reserva';
import { Contacto } from './pages/contacto/contacto';
import { Admin } from './pages/admin/admin';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'carta', component: Carta },
  { path: 'reserva', component: Reserva },
  { path: 'contacto', component: Contacto },
  { path: 'admin', component: Admin },
  { path: '**', redirectTo: '' }
];
