import { Component, ElementRef, ViewChild } from '@angular/core';
import type { AfterViewInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { createMenu } from '../../vendor/index';
import type { MenuController } from '../../vendor/index';
import { CartService } from './cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/">Market<span>Street</span></a>
      <a class="cart-link" routerLink="/cart">Cart <span class="count">{{ cart.count }}</span></a>
    </header>
    <div class="layout">
      <aside class="sidebar">
        <p class="eyebrow">Explore the shop</p>
        <div #menu></div>
        <p class="menu-error" [hidden]="!menuError">Navigation is unavailable. Please refresh the page.</p>
      </aside>
      <main><router-outlet></router-outlet></main>
    </div>
    <footer>Good things for everyday rituals.</footer>
  `
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('menu', { static: true }) private menu!: ElementRef<HTMLElement>;
  private controller?: MenuController;
  private destroyed = false;
  menuError = false;

  constructor(public cart: CartService, private router: Router) {}

  async ngAfterViewInit(): Promise<void> {
    try {
      const controller = await createMenu(this.menu.nativeElement, {
        mapUrl: new URL('dynamic-menu-map.json', document.baseURI).href,
        configUrl: new URL('dynamic-menu-config.json', document.baseURI).href,
        onNavigate: (item, event) => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !item.href) return;
          const url = new URL(item.href, document.baseURI);
          if (url.origin !== window.location.origin) return;
          event.preventDefault();
          void this.router.navigateByUrl(url.pathname + url.search + url.hash);
        }
      });
      if (this.destroyed) controller.destroy();
      else this.controller = controller;
    } catch (error) {
      if (!this.destroyed) {
        this.menuError = true;
        console.error('Could not load navigation', error);
      }
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.controller?.destroy();
  }
}