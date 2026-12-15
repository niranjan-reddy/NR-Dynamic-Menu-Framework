import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService, PRODUCTS } from './cart.service';
import type { Product } from './cart.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CurrencyPipe, NgFor, NgIf, RouterLink],
  template: `
    <section class="hero">
      <p class="eyebrow">A little better every day</p>
      <h1>Find your new favorite.</h1>
      <p>Thoughtful pantry staples for the moments that matter.</p>
    </section>
    <section class="catalog">
      <div class="section-heading"><div><p class="eyebrow">The collection</p><h2>{{ title }}</h2></div><a routerLink="/">View all</a></div>
      <div class="products" *ngIf="products.length; else empty">
        <article class="product" *ngFor="let product of products">
          <div class="product-art" aria-hidden="true">{{ product.icon }}</div>
          <div class="product-body"><h3>{{ product.name }}</h3><p>{{ product.description }}</p>
            <div class="product-bottom"><strong>{{ product.price | currency }}</strong><button type="button" (click)="cart.add(product)">Add to cart</button></div>
          </div>
        </article>
      </div>
      <ng-template #empty><p>No products found in this category.</p></ng-template>
    </section>
  `
})
export class CatalogComponent {
  constructor(private route: ActivatedRoute, public cart: CartService) {}

  get products(): Product[] {
    const category = this.route.snapshot.paramMap.get('category');
    return category ? PRODUCTS.filter(product => product.category === category) : PRODUCTS;
  }

  get title(): string {
    const category = this.route.snapshot.paramMap.get('category');
    return category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Shop all';
  }
}