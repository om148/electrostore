import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatBadgeModule, MatMenuModule, FormsModule],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <!-- Logo -->
        <a routerLink="/" class="logo">
          <span class="logo-icon">⚡</span>
          <span class="logo-text">ElectroStore</span>
        </a>

        <!-- Center Nav Links -->
        <div class="nav-links">
          <a routerLink="/" class="nav-link">Home</a>
          <button class="nav-link cat-trigger" [matMenuTriggerFor]="catMenu">
            Categories <mat-icon>expand_more</mat-icon>
          </button>
          <mat-menu #catMenu="matMenu" class="mega-menu">
            <div class="cat-menu-grid">
              <button mat-menu-item *ngFor="let cat of navCategories" [routerLink]="['/products']" [queryParams]="{category: cat.name}">
                <div class="menu-cat-item" [class.no-img]="!cat.image">
                  <div class="menu-cat-icon">
                    <img *ngIf="cat.image" [src]="cat.image" (error)="onImgError($event)" />
                    <span *ngIf="!cat.image">{{cat.icon || '📦'}}</span>
                  </div>
                  <span class="menu-cat-name">{{cat.name}}</span>
                </div>
              </button>
              <button mat-menu-item routerLink="/products" class="view-all-cats">
                <mat-icon>grid_view</mat-icon> View All Shop
              </button>
            </div>
          </mat-menu>
          <a routerLink="/products" class="nav-link">Shop</a>
        </div>

        <!-- Right Actions -->
        <div class="nav-actions">
          <!-- Search -->
          <button class="icon-btn search-trigger" (click)="toggleSearch()" title="Search">
            <mat-icon>search</mat-icon>
          </button>

          <!-- Cart -->
          <a routerLink="/cart" class="icon-btn cart-btn" title="Cart">
            <mat-icon [matBadge]="cartCount > 0 ? cartCount : null" matBadgeColor="accent">shopping_bag</mat-icon>
          </a>

          <!-- Auth -->
          <ng-container *ngIf="isLoggedIn; else loginBtns">
            <button class="user-pill" [matMenuTriggerFor]="userMenu">
              <mat-icon>person</mat-icon>
              <span>{{ userName }}</span>
              <mat-icon class="chevron">expand_more</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu" yPosition="below">
              <button mat-menu-item routerLink="/admin" *ngIf="isAdmin">
                <mat-icon>dashboard</mat-icon> Admin
              </button>
              <button mat-menu-item routerLink="/profile">
                <mat-icon>person</mat-icon> My Profile
              </button>
              <button mat-menu-item (click)="logout()">
                <mat-icon>logout</mat-icon> Sign Out
              </button>
            </mat-menu>
          </ng-container>

          <ng-template #loginBtns>
            <button class="auth-btn" [matMenuTriggerFor]="authMenu">
              <mat-icon>account_circle</mat-icon> Sign In
              <mat-icon class="chevron">expand_more</mat-icon>
            </button>
            <mat-menu #authMenu="matMenu" yPosition="below">
              <button mat-menu-item routerLink="/login">
                <mat-icon>login</mat-icon> Login
              </button>
              <button mat-menu-item routerLink="/register">
                <mat-icon>person_add</mat-icon> Register
              </button>
            </mat-menu>
          </ng-template>
        </div>
      </div>

      <!-- Search Bar (expandable) -->
      <div class="search-bar" [class.open]="searchOpen">
        <div class="search-inner">
          <mat-icon>search</mat-icon>
          <input #searchInput [(ngModel)]="searchQuery" (keyup.enter)="onSearch()"
                 placeholder="Search products, brands..." />
          <button class="close-search" (click)="toggleSearch()">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    :host {
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      padding: 16px 24px;
      pointer-events: none;
    }
    .navbar {
      pointer-events: auto;
      background: rgba(13, 13, 20, 0.85);
      backdrop-filter: blur(25px) saturate(200%);
      -webkit-backdrop-filter: blur(25px) saturate(200%);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 22px;
      box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.9);
      max-width: 1400px;
      margin: 0 auto;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      animation: navbarEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes navbarEntry {
      from { transform: translateY(-20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .navbar::after {
      content: '';
      position: absolute;
      inset: -1px;
      border-radius: 20px;
      padding: 1px;
      background: linear-gradient(90deg, transparent, var(--neon-cyan), var(--neon-purple), transparent);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      opacity: 0.3;
      pointer-events: none;
    }
    .nav-container {
      display: flex; align-items: center;
      padding: 0 24px; min-height: 64px; gap: 24px;
    }
    .logo {
      display: flex; align-items: center; gap: 10px;
      text-decoration: none; color: var(--text-main);
      font-size: 1.3rem; font-weight: 800;
      letter-spacing: -0.8px; white-space: nowrap; flex-shrink: 0;
      text-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
      transition: all 0.3s;
    }
    .logo:hover { transform: scale(1.02); filter: brightness(1.1); }
    .logo-icon { font-size: 1.6rem; filter: drop-shadow(var(--glow-cyan)); }
    .logo-text { background: linear-gradient(135deg, #fff 0%, var(--neon-cyan) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .nav-links {
      display: flex; align-items: center; gap: 8px; flex: 1; justify-content: center;
    }
    .nav-link {
      color: var(--text-muted); text-decoration: none;
      font-size: 0.95rem; font-weight: 800;
      padding: 12px 24px; border-radius: 16px;
      transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
      white-space: nowrap;
      position: relative;
      letter-spacing: -0.2px;
      text-transform: uppercase;
      font-size: 0.75rem;
    }
    .nav-link:hover { color: var(--neon-cyan); background: rgba(0, 240, 255, 0.05); transform: translateY(-1px); }
    .nav-link::after {
      content: ''; position: absolute; bottom: 6px; left: 50%; width: 0; height: 2px;
      background: var(--neon-cyan); transition: all 0.3s; transform: translateX(-50%);
      box-shadow: var(--glow-cyan); border-radius: 2px;
    }
    .nav-link:hover::after { width: 40%; }
    
    .cat-trigger { background: none; border: none; font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 6px; }
    .cat-trigger mat-icon { font-size: 20px !important; width: 20px; height: 20px; transition: transform 0.4s; color: var(--neon-cyan); }
    .cat-trigger:hover mat-icon { transform: rotate(180deg); }

    .cat-menu-grid { padding: 12px; display: grid; gap: 8px; min-width: 240px; background: rgba(10,10,15,0.95); border-radius: 20px; }
    .menu-cat-item { display: flex; align-items: center; gap: 14px; padding: 4px 0; }
    .menu-cat-icon { width: 38px; height: 38px; border-radius: 12px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 1.3rem; border: 1px solid var(--border-color); transition: all 0.3s; }
    .menu-cat-icon.no-img { background: linear-gradient(135deg, rgba(0,240,255,0.1), rgba(176,38,255,0.1)); }
    .menu-cat-icon img { width: 100%; height: 100%; object-fit: cover; }
    .menu-cat-name { font-weight: 600; color: var(--text-main); font-size: 0.95rem; transition: color 0.3s; }
    button[mat-menu-item]:hover .menu-cat-icon { border-color: var(--neon-cyan); box-shadow: var(--glow-cyan); transform: scale(1.05); }
    button[mat-menu-item]:hover .menu-cat-name { color: var(--neon-cyan); }
    .view-all-cats { border-top: 1px solid rgba(255,255,255,0.1) !important; margin-top: 8px !important; color: var(--neon-cyan) !important; font-weight: 700 !important; border-radius: 12px !important; }
    
    .nav-actions {
      display: flex; align-items: center; gap: 12px; flex-shrink: 0;
    }
    .icon-btn {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: 12px;
      background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); cursor: pointer;
      color: var(--text-main); transition: all 0.3s;
      text-decoration: none;
    }
    .icon-btn:hover { background: rgba(0, 240, 255, 0.1); border-color: var(--neon-cyan); color: var(--neon-cyan); box-shadow: var(--glow-cyan); transform: translateY(-2px); }
    .cart-btn mat-icon { animation: breathing 3s ease-in-out infinite; }
    @keyframes breathing {
      0%, 100% { filter: drop-shadow(0 0 2px var(--neon-cyan)); }
      50% { filter: drop-shadow(0 0 8px var(--neon-cyan)); }
    }
    
    .user-pill {
      display: flex; align-items: center; gap: 6px;
      background: rgba(0,0,0,0.3); border: 1px solid var(--border-color);
      border-radius: 14px; padding: 8px 14px;
      cursor: pointer; color: var(--text-main); font-size: 0.85rem; font-weight: 700;
      transition: all 0.3s; font-family: inherit;
    }
    .user-pill:hover { background: rgba(255,255,255,0.05); border-color: var(--text-main); transform: translateY(-1px); }
    .user-pill mat-icon { font-size: 20px !important; width: 20px; height: 20px; color: var(--neon-cyan); }
    .chevron { font-size: 18px !important; color: var(--text-muted); }
    
    .auth-btn {
      display: flex; align-items: center; gap: 8px;
      background: var(--neon-purple); border: none; border-radius: 14px;
      padding: 10px 18px; cursor: pointer;
      color: white; font-size: 0.85rem; font-weight: 800;
      transition: all 0.3s; font-family: inherit;
      box-shadow: var(--glow-purple);
    }
    .auth-btn:hover { transform: translateY(-2px); box-shadow: 0 0 20px rgba(176, 38, 255, 0.6); }
    
    /* Search bar inside island */
    .search-bar {
      max-height: 0; overflow: hidden;
      transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      background: transparent;
    }
    .search-bar.open { max-height: 70px; border-top: 1px solid var(--border-color); }
    .search-inner {
      max-width: 1200px; margin: 0 auto;
      display: flex; align-items: center; gap: 12px; padding: 12px 24px;
    }
    .search-inner mat-icon { color: var(--neon-cyan); font-size: 22px !important; text-shadow: var(--glow-cyan); }
    .search-inner input {
      flex: 1; border: none; outline: none; background: none;
      font-size: 1rem; color: var(--text-main); font-family: inherit; font-weight: 600;
    }
    .search-inner input::placeholder { color: var(--text-muted); }
    .close-search {
      background: rgba(255,255,255,0.05); border: none; cursor: pointer; color: var(--text-main);
      display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;
      border-radius: 50%; transition: all 0.3s;
    }
    .close-search:hover { background: var(--neon-pink); color: white; transform: rotate(90deg); }
    
    @media (max-width: 992px) {
      :host { padding: 12px; }
      .nav-links { display: none; }
      .nav-container { padding: 0 16px; }
    }
  `]
})
export class NavbarComponent implements OnInit {
  cartCount = 0;
  isLoggedIn = false;
  isAdmin = false;
  userName = '';
  searchQuery = '';
  searchOpen = false;
  navCategories: any[] = [];

  constructor(private cartService: CartService, private authService: AuthService, private categoryService: CategoryService, private router: Router) { }

  ngOnInit() {
    this.cartService.cart$.subscribe(() => this.cartCount = this.cartService.getCount());
    this.authService.user$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'admin';
      this.userName = user?.name?.split(' ')[0] || '';
    });
    this.categoryService.getAll().subscribe({ next: cats => { this.navCategories = cats.slice(0, 4); }, error: () => { } });
  }

  toggleSearch() { this.searchOpen = !this.searchOpen; }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { search: this.searchQuery } });
      this.searchOpen = false;
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  onImgError(e: any) {
    e.target.src = 'https://via.placeholder.com/32x32/1a1a2e/6366f1?text=';
  }
}
