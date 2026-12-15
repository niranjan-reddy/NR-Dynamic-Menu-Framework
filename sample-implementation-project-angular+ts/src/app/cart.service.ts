import { Injectable } from '@angular/core';

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  icon: string;
}

export const PRODUCTS: Product[] = [
  { id: 'coffee', name: 'Morning coffee', category: 'coffee', description: 'A smooth, everyday blend.', price: 14, icon: '☕' },
  { id: 'tea', name: 'Green tea', category: 'tea', description: 'A bright and refreshing cup.', price: 11, icon: '🍵' },
  { id: 'chocolate', name: 'Dark chocolate', category: 'sweets', description: 'Rich chocolate for slow afternoons.', price: 8, icon: '🍫' },
  { id: 'granola', name: 'Toasted granola', category: 'breakfast', description: 'Oats, nuts, and a little honey.', price: 12, icon: '🥣' }
];

export interface CartLine {
  product: Product;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines: CartLine[] = [];

  add(product: Product): void {
    const line = this.lines.find(item => item.product.id === product.id);
    if (line) line.quantity++;
    else this.lines.push({ product, quantity: 1 });
  }

  remove(product: Product): void {
    const index = this.lines.findIndex(item => item.product.id === product.id);
    if (index < 0) return;
    if (--this.lines[index].quantity === 0) this.lines.splice(index, 1);
  }

  get count(): number {
    return this.lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  get total(): number {
    return this.lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  }
}