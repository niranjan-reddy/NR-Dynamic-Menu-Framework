import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from './cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, NgFor, NgIf, RouterLink],
  template: `
    <section class="cart-page">
      <p class="eyebrow">Your selection</p><h1>Shopping cart</h1>
      <div *ngIf="cart.lines.length; else empty">
        <article class="cart-row" *ngFor="let line of cart.lines">
          <span class="cart-icon" aria-hidden="true">{{ line.product.icon }}</span>
          <div class="cart-details"><h2>{{ line.product.name }}</h2><p>{{ line.product.price | currency }} each</p></div>
          <div class="quantity"><button type="button" (click)="cart.remove(line.product)" [attr.aria-label]="'Remove one ' + line.product.name">−</button><span>{{ line.quantity }}</span><button type="button" (click)="cart.add(line.product)" [attr.aria-label]="'Add one ' + line.product.name">+</button></div>
          <strong>{{ line.product.price * line.quantity | currency }}</strong>
        </article>
        <div class="total"><span>Total</span><strong>{{ cart.total | currency }}</strong></div>
      </div>
      <ng-template #empty><p>Your cart is empty.</p></ng-template>
      <a class="continue" routerLink="/">← Continue shopping</a>
    </section>
  `
})
export class CartComponent {
  constructor(public cart: CartService) {}
}