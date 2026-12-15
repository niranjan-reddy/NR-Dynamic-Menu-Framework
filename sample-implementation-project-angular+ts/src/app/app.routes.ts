import type { Routes } from '@angular/router';
import { CartComponent } from './cart.component';
import { CatalogComponent } from './catalog.component';

export const routes: Routes = [
  { path: '', component: CatalogComponent },
  { path: 'category/:category', component: CatalogComponent },
  { path: 'cart', component: CartComponent },
  { path: '**', redirectTo: '' }
];