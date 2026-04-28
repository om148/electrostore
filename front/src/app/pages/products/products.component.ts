import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { CategoryService } from '../../services/category.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/models';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatButtonModule, MatIconModule, MatSelectModule, MatChipsModule, MatSnackBarModule],
  template: `
    <div class="products-page">
      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="sidebar-section">
          <h3>Categories</h3>
          <div class="filter-list">
            <button *ngFor="let cat of categories" class="filter-item" [class.active]="selectedCategory === cat.name"
              (click)="setCategory(cat.name)">
              <img *ngIf="cat.image" [src]="cat.image" class="cat-mini-img" (error)="onImgError($event)" />
              <span *ngIf="!cat.image">{{cat.icon || '📦'}}</span>
              {{cat.name}}
            </button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3>Price Range</h3>
          <div class="filter-list">
            <button class="filter-item" [class.active]="minPrice==null&&maxPrice==10000" (click)="setPriceRange(null, 10000)">Under ₹10,000</button>
            <button class="filter-item" [class.active]="minPrice==10000&&maxPrice==50000" (click)="setPriceRange(10000, 50000)">₹10,000 – ₹50,000</button>
            <button class="filter-item" [class.active]="minPrice==50000&&maxPrice==100000" (click)="setPriceRange(50000, 100000)">₹50,000 – ₹1,00,000</button>
            <button class="filter-item" [class.active]="minPrice==100000&&maxPrice==null" (click)="setPriceRange(100000, null)">Above ₹1,00,000</button>
          </div>
          <div class="price-inputs" style="margin-top:10px;">
            <input type="number" [(ngModel)]="minPrice" placeholder="Min ₹" class="price-input" />
            <input type="number" [(ngModel)]="maxPrice" placeholder="Max ₹" class="price-input" />
          </div>
          <button mat-stroked-button class="apply-btn" (click)="applyFilters()">Apply</button>
        </div>

        <button mat-button class="clear-btn" (click)="clearFilters()">
          <mat-icon>clear</mat-icon> Clear Filters
        </button>
      </aside>

      <!-- MAIN -->
      <main class="products-main">
        <div class="products-header">
          <h1>{{pageTitle}}</h1>
          <div class="header-right">
            <span class="total-count">{{totalProducts}} products</span>
            <select [(ngModel)]="sortBy" (change)="applyFilters()" class="sort-select">
              <option value="">Sort: Latest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div class="active-filters" *ngIf="selectedCategory || selectedBrand || minPrice || maxPrice">
          <span class="filter-tag" *ngIf="selectedCategory">{{selectedCategory}} <button (click)="setCategory('')">×</button></span>
          <span class="filter-tag" *ngIf="selectedBrand">{{selectedBrand}} <button (click)="setBrand('')">×</button></span>
          <span class="filter-tag" *ngIf="minPrice || maxPrice">₹{{minPrice || 0}}–₹{{maxPrice || '∞'}} <button (click)="minPrice=null;maxPrice=null;applyFilters()">×</button></span>
        </div>

        <div class="products-grid" *ngIf="!loading && products.length > 0">
            <div class="product-card" *ngFor="let product of products" (click)="openQV(product)">
            <div class="product-badge" *ngIf="product.badge">{{product.badge}}</div>
            <div class="product-img-wrap">
              <img [src]="product.images[0]" [alt]="product.name" (error)="onImgError($event)" />
              <div class="product-overlay" *ngIf="!isAdmin" (click)="$event.stopPropagation()">
                <button mat-mini-fab class="quick-add" (click)="addToCart(product); $event.stopPropagation()">
                  <mat-icon>add_shopping_cart</mat-icon>
                </button>
                <a [routerLink]="['/products', product._id]" mat-mini-fab class="view-btn" (click)="$event.stopPropagation()">
                  <mat-icon>visibility</mat-icon>
                </a>
              </div>
            </div>
            <div class="product-info">
              <div class="product-brand">{{product.brand}}</div>
              <h3 class="product-name">{{product.name}}</h3>
              <div class="product-price">
                <span class="price">₹{{product.price | number:'1.0-0'}}</span>
                <span class="orig" *ngIf="product.originalPrice > product.price">₹{{product.originalPrice | number:'1.0-0'}}</span>
                <span class="discount" *ngIf="product.originalPrice > product.price">
                  -{{getDiscount(product)}}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="!loading && products.length === 0">
          <mat-icon>search_off</mat-icon>
          <h3>No Products Found</h3>
          <p>Try adjusting your filters.</p>
          <button mat-raised-button (click)="clearFilters()" class="clear-all-btn">Clear All Filters</button>
        </div>

        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
        </div>

        <!-- PAGINATION -->
        <div class="pagination" *ngIf="totalPages > 1 && !loading">
          <button mat-icon-button [disabled]="currentPage === 1" (click)="changePage(currentPage - 1)">
            <mat-icon>chevron_left</mat-icon>
          </button>
          <button *ngFor="let p of pageNumbers" mat-button [class.active-page]="p === currentPage" (click)="changePage(p)">{{p}}</button>
          <button mat-icon-button [disabled]="currentPage === totalPages" (click)="changePage(currentPage + 1)">
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>
      </main>

      <!-- QUICK VIEW BACKDROP -->
      <div class="qv-backdrop" *ngIf="quickViewProduct" (click)="closeQV()"></div>

      <!-- QUICK VIEW PANEL -->
      <div class="qv-panel" [class.qv-open]="quickViewProduct">
        <ng-container *ngIf="quickViewProduct">
          <!-- Header -->
          <div class="qv-header">
            <span class="qv-badge" *ngIf="quickViewProduct.badge">{{quickViewProduct.badge}}</span>
            <button class="qv-close" (click)="closeQV()"><mat-icon>close</mat-icon></button>
          </div>

          <!-- Image + Info row -->
          <div class="qv-body">
            <div class="qv-img-wrap">
              <img [src]="quickViewProduct.images[0]" [alt]="quickViewProduct.name" (error)="onImgError($event)" class="qv-img" />
            </div>
            <div class="qv-info">
              <div class="qv-brand">{{quickViewProduct.brand}}</div>
              <h2 class="qv-name">{{quickViewProduct.name}}</h2>
              <div class="qv-cat">{{quickViewProduct.category}}</div>
              <div class="qv-rating" *ngIf="quickViewProduct.rating">
                <span *ngFor="let s of [1,2,3,4,5]" class="star" [class.filled]="s <= quickViewProduct.rating">★</span>
                <span class="qv-reviews">({{quickViewProduct.numReviews || 0}} reviews)</span>
              </div>
              <div class="qv-price-row">
                <span class="qv-price">₹{{quickViewProduct.price | number:'1.0-0'}}</span>
                <span class="qv-orig" *ngIf="quickViewProduct.originalPrice > quickViewProduct.price">₹{{quickViewProduct.originalPrice | number:'1.0-0'}}</span>
                <span class="qv-disc" *ngIf="quickViewProduct.originalPrice > quickViewProduct.price">-{{getDiscount(quickViewProduct)}}% OFF</span>
              </div>
              <div class="qv-stock" [class.out]="quickViewProduct.stock === 0">
                <mat-icon>{{quickViewProduct.stock > 0 ? 'check_circle' : 'cancel'}}</mat-icon>
                {{quickViewProduct.stock > 0 ? (quickViewProduct.stock + ' in stock') : 'Out of stock'}}
              </div>
              <p class="qv-desc">{{quickViewProduct.description}}</p>

              <!-- Qty picker + Actions -->
              <div class="qv-qty-row" *ngIf="!isAdmin">
                <div class="qv-qty">
                  <button (click)="qvQty = qvQty > 1 ? qvQty - 1 : 1">−</button>
                  <span>{{qvQty}}</span>
                  <button (click)="qvQty = qvQty < quickViewProduct.stock ? qvQty + 1 : qvQty">+</button>
                </div>
              </div>
              <div class="qv-actions" *ngIf="!isAdmin">
                <button class="qv-cart-btn" (click)="qvAddToCart()" [disabled]="quickViewProduct.stock === 0">
                  <mat-icon>add_shopping_cart</mat-icon> Add to Cart
                </button>
                <button class="qv-buy-btn" [routerLink]="['/products', quickViewProduct._id]" (click)="closeQV()" [disabled]="quickViewProduct.stock === 0">
                  <mat-icon>flash_on</mat-icon> Buy Now
                </button>
              </div>
              <a class="qv-full-link" [routerLink]="['/products', quickViewProduct._id]" (click)="closeQV()">
                View Full Details →
              </a>
            </div>
          </div>

          <!-- Related Products -->
          <div class="qv-related" *ngIf="qvRelated.length > 0">
            <h3 class="qv-related-title">Related Products</h3>
            <div class="qv-related-grid">
              <div class="qv-rel-card" *ngFor="let r of qvRelated" (click)="openQV(r)">
                <img [src]="r.images[0]" [alt]="r.name" (error)="onImgError($event)" />
                <div class="qv-rel-name">{{r.name}}</div>
                <div class="qv-rel-price">₹{{r.price | number:'1.0-0'}}</div>
              </div>
            </div>
          </div>

        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .products-page { display: flex; min-height: calc(100vh - 52px); background: var(--bg-dark); }
    .sidebar {
      width: 240px; min-width: 200px; background: var(--surface-dark);
      border-right: 1px solid var(--border-color); padding: 28px 18px;
      display: flex; flex-direction: column; gap: 24px;
    }
    .sidebar-section h3 { color: var(--text-muted); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; font-weight: 800; }
    .filter-list { display: flex; flex-direction: column; gap: 2px; }
    .filter-item {
      text-align: left; background: none; border: none; color: var(--text-main);
      padding: 8px 10px; border-radius: 8px; cursor: pointer; font-size: 0.88rem;
      font-family: inherit; transition: all 0.2s;
      display: flex; align-items: center; gap: 10px;
    }
    .filter-item:hover { background: rgba(255,255,255,0.05); color: var(--neon-cyan); }
    .filter-item.active { background: rgba(0,240,255,0.1); color: var(--neon-cyan); font-weight: 700; text-shadow: var(--glow-cyan); }
    .cat-mini-img { width: 22px; height: 22px; border-radius: 4px; object-fit: cover; }
    .price-inputs { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
    .price-input {
      flex: 1; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color);
      color: var(--text-main); padding: 7px 10px; border-radius: 8px; font-size: 0.85rem; outline: none; font-family: inherit;
    }
    .price-input:focus { border-color: var(--neon-cyan); background: rgba(0,240,255,0.05); }
    .price-inputs span { color: var(--text-muted); }
    .apply-btn { width: 100%; border-color: var(--neon-cyan) !important; color: var(--neon-cyan) !important; border-radius: 8px !important; font-family: inherit !important; box-shadow: var(--glow-cyan); }
    .clear-btn { color: var(--text-muted) !important; font-family: inherit !important; transition: color 0.2s; }
    .clear-btn:hover { color: var(--neon-pink) !important; text-shadow: var(--glow-pink); }
    .products-main { flex: 1; padding: 32px; }
    .products-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .products-header h1 { font-size: 1.8rem; font-weight: 800; color: var(--text-main); letter-spacing: -0.5px; text-shadow: var(--glow-cyan); }
    .header-right { display: flex; align-items: center; gap: 16px; }
    .total-count { color: var(--text-muted); font-size: 0.88rem; }
    .sort-select {
      background: var(--surface-dark); border: 1px solid var(--border-color);
      color: var(--text-main); padding: 7px 12px; border-radius: 8px; outline: none; cursor: pointer;
      font-family: inherit; font-size: 0.88rem;
    }
    .active-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
    .filter-tag {
      display: flex; align-items: center; gap: 6px;
      background: rgba(0,240,255,0.1); border: 1px solid var(--neon-cyan);
      color: var(--neon-cyan); padding: 4px 12px; border-radius: 20px; font-size: 0.82rem; font-weight: 700; box-shadow: var(--glow-cyan);
    }
    .filter-tag button { background: none; border: none; color: var(--neon-cyan); cursor: pointer; font-size: 1rem; line-height: 1; }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 18px; }
    .product-card {
      background: var(--surface-dark); border-radius: 18px; overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.4); border: 1px solid var(--border-color); transition: all 0.3s; position: relative;
    }
    .product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 36px rgba(0,0,0,0.8), var(--glow-purple); border-color: var(--neon-purple); }
    .product-badge {
      position: absolute; top: 12px; left: 12px; z-index: 2;
      background: var(--neon-pink); color: white; box-shadow: var(--glow-pink);
      padding: 3px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 800;
    }
    .product-img-wrap { position: relative; height: 195px; overflow: hidden; background: rgba(0,0,0,0.3); }
    .product-img-wrap img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.4s; }
    .product-card:hover .product-img-wrap img { transform: scale(1.04); }
    .product-overlay {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px;
      background: rgba(0,0,0,0.4); opacity: 0; transition: opacity 0.3s;
    }
    .product-card:hover .product-overlay { opacity: 1; }
    .quick-add { background: rgba(10,10,15,0.8) !important; border: 1px solid var(--neon-cyan); color: var(--neon-cyan) !important; box-shadow: 0 4px 14px rgba(0,0,0,0.5) !important; transition: all 0.2s!important; }
    .quick-add:hover { background: var(--neon-cyan) !important; color: #0a0a0f !important; box-shadow: var(--glow-cyan) !important; transform: scale(1.1); }
    .view-btn { background: rgba(10,10,15,0.8) !important; border: 1px solid var(--neon-purple); color: var(--neon-purple) !important; box-shadow: 0 4px 14px rgba(0,0,0,0.5) !important; transition: all 0.2s!important; }
    .view-btn:hover { background: var(--neon-purple) !important; color: white !important; box-shadow: var(--glow-purple) !important; transform: scale(1.1); }
    .product-info { padding: 16px 18px; }
    .product-brand { color: var(--neon-cyan); font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
    .product-name { font-size: 0.9rem; font-weight: 600; margin-bottom: 8px; color: var(--text-main); }
    .product-name a { color: var(--text-main); text-decoration: none; transition: color 0.2s; }
    .product-name a:hover { color: var(--neon-cyan); text-shadow: var(--glow-cyan); }
    .product-rating { display: flex; align-items: center; gap: 4px; margin-bottom: 8px; font-size: 0.82rem; }
    .stars { color: #f5a623; }
    .reviews { color: var(--text-muted); }
    .product-price { display: flex; align-items: baseline; gap: 8px; }
    .price { font-size: 1.1rem; font-weight: 800; color: var(--text-main); }
    .orig { font-size: 0.82rem; color: var(--text-muted); text-decoration: line-through; }
    .discount { font-size: 0.72rem; background: rgba(0,240,255,0.1); color: var(--neon-cyan); border: 1px solid var(--neon-cyan); padding: 2px 8px; border-radius: 20px; font-weight: 700; box-shadow: var(--glow-cyan); }
    .empty-state { text-align: center; padding: 80px 0; color: var(--text-muted); }
    .empty-state mat-icon { font-size: 56px !important; height: 56px; width: 56px; margin-bottom: 16px; color: rgba(255,255,255,0.2); }
    .empty-state h3 { font-size: 1.3rem; color: var(--text-main); margin-bottom: 8px; }
    .clear-all-btn { margin-top: 20px; background: var(--neon-cyan) !important; color: #0a0a0f !important; border-radius: 20px !important; font-weight: 700; box-shadow: var(--glow-cyan); }
    .loading-state { display: flex; justify-content: center; padding: 80px; }
    .spinner { width: 36px; height: 36px; border: 2.5px solid rgba(255,255,255,0.1); border-top-color: var(--neon-cyan); border-radius: 50%; animation: spin 0.7s linear infinite; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 6px; margin-top: 36px; }
    .pagination button { color: var(--text-main) !important; }
    .active-page { background: rgba(0,240,255,0.1) !important; color: var(--neon-cyan) !important; border-radius: 8px !important; border: 1px solid var(--neon-cyan); box-shadow: var(--glow-cyan); }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ═══ QUICK VIEW ═══ */
    .qv-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.7);
      backdrop-filter: blur(8px); z-index: 900;
      animation: fadeIn 0.3s ease;
    }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }

    .qv-panel {
      position: fixed; top: 0; right: -100%; width: min(600px, 95vw);
      height: 100vh; background: var(--bg-dark); z-index: 901;
      overflow-y: auto; box-shadow: -10px 0 40px rgba(0,240,255,0.1);
      border-left: 1px solid var(--border-color);
      transition: right 0.35s cubic-bezier(.4,0,.2,1);
    }
    .qv-panel.qv-open { right: 0; }

    .qv-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 18px 24px; border-bottom: 1px solid var(--border-color); position: sticky; top: 0; background: rgba(10,10,15,0.95); backdrop-filter: blur(10px); z-index: 2;
    }
    .qv-badge { background: var(--neon-pink); color: white; padding: 3px 12px; border-radius: 20px; font-size: 0.72rem; font-weight: 800; box-shadow: var(--glow-pink); }
    .qv-close { background: rgba(255,255,255,0.1); border: 1px solid var(--border-color); color: var(--text-main); border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; margin-left: auto; transition: all 0.2s; }
    .qv-close:hover { background: rgba(255,0,60,0.2); color: var(--neon-pink); border-color: var(--neon-pink); box-shadow: var(--glow-pink); }
    .qv-close mat-icon { font-size: 20px !important; }

    .qv-body { display: flex; flex-direction: column; gap: 0; }
    .qv-img-wrap { width: 100%; height: 280px; overflow: hidden; background: rgba(0,0,0,0.3); border-bottom: 1px solid var(--border-color); }
    .qv-img { width: 100%; height: 100%; object-fit: contain; }
    .qv-info { padding: 24px; }

    .qv-brand { font-size: 0.78rem; color: var(--neon-cyan); text-transform: uppercase; letter-spacing: 1px; font-weight: 800; margin-bottom: 6px; }
    .qv-name { font-size: 1.4rem; font-weight: 800; color: var(--text-main); margin: 0 0 6px; line-height: 1.3; text-shadow: 0 0 8px rgba(255,255,255,0.1); }
    .qv-cat { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 10px; }
    .qv-rating { display: flex; align-items: center; gap: 6px; margin-bottom: 14px; }
    .star { color: rgba(255,255,255,0.2); font-size: 1rem; }
    .star.filled { color: #f5a623; text-shadow: 0 0 8px rgba(245, 166, 35, 0.5); }
    .qv-reviews { font-size: 0.78rem; color: var(--text-muted); }

    .qv-price-row { display: flex; align-items: baseline; gap: 10px; margin-bottom: 12px; }
    .qv-price { font-size: 1.8rem; font-weight: 800; color: var(--text-main); }
    .qv-orig { font-size: 1rem; color: var(--text-muted); text-decoration: line-through; }
    .qv-disc { font-size: 0.78rem; background: rgba(0,240,255,0.1); color: var(--neon-cyan); border: 1px solid var(--neon-cyan); padding: 3px 10px; border-radius: 20px; font-weight: 700; box-shadow: var(--glow-cyan); }

    .qv-stock { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; color: #34c759; font-weight: 700; margin-bottom: 14px; text-shadow: 0 0 8px rgba(52,199,89,0.4); }
    .qv-stock mat-icon { font-size: 18px !important; width: 18px; height: 18px; }
    .qv-stock.out { color: var(--neon-pink); text-shadow: var(--glow-pink); }
    .qv-desc { font-size: 0.88rem; color: var(--text-muted); line-height: 1.65; margin-bottom: 20px; }

    .qv-qty-row { margin-bottom: 14px; }
    .qv-qty { display: inline-flex; align-items: center; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); border-radius: 12px; overflow: hidden; }
    .qv-qty button { width: 38px; height: 38px; border: none; background: transparent; color: var(--text-main); cursor: pointer; font-size: 1.1rem; font-weight: 600; transition: background 0.2s; }
    .qv-qty button:hover { background: rgba(255,255,255,0.1); color: var(--neon-cyan); }
    .qv-qty span { min-width: 42px; text-align: center; font-size: 0.95rem; font-weight: 700; color: var(--text-main); }

    .qv-actions { display: flex; gap: 10px; margin-bottom: 14px; }
    .qv-cart-btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      background: rgba(10,10,15,0.8); color: var(--neon-cyan); border: 1px solid var(--neon-cyan); border-radius: 14px;
      padding: 13px 20px; font-size: 0.9rem; font-weight: 700; cursor: pointer; transition: 0.2s; box-shadow: 0 0 10px rgba(0,240,255,0.1);
    }
    .qv-cart-btn:hover { background: var(--neon-cyan); color: #0a0a0f; box-shadow: var(--glow-cyan); }
    .qv-cart-btn:disabled { opacity: 0.4; cursor: not-allowed; border-color: var(--border-color); color: var(--text-muted); box-shadow: none; }
    .qv-cart-btn mat-icon { font-size: 20px !important; width: 20px; height: 20px; }
    .qv-buy-btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      background: var(--neon-purple); color: white; border: none; border-radius: 14px;
      padding: 13px 20px; font-size: 0.9rem; font-weight: 700; cursor: pointer; transition: 0.2s; box-shadow: var(--glow-purple);
    }
    .qv-buy-btn:hover { background: #b050f7; box-shadow: 0 0 25px rgba(168, 85, 247, 0.8); }
    .qv-buy-btn:disabled { opacity: 0.4; cursor: not-allowed; background: var(--surface-dark); box-shadow: none; }
    .qv-buy-btn mat-icon { font-size: 20px !important; width: 20px; height: 20px; }
    .qv-full-link { font-size: 0.82rem; color: var(--neon-cyan); text-decoration: none; transition: all 0.2s; }
    .qv-full-link:hover { text-shadow: var(--glow-cyan); text-decoration: underline; }

    /* Related products */
    .qv-related { padding: 0 24px 28px; border-top: 1px solid var(--border-color); margin-top: 4px; }
    .qv-related-title { font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 20px 0 14px; text-shadow: 0 0 5px rgba(255,255,255,0.1); }
    .qv-related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .qv-rel-card { cursor: pointer; border-radius: 14px; overflow: hidden; background: var(--surface-dark); border: 1px solid var(--border-color); transition: all 0.2s; }
    .qv-rel-card:hover { transform: translateY(-3px); border-color: var(--neon-cyan); box-shadow: 0 4px 15px rgba(0,240,255,0.2); }
    .qv-rel-card img { width: 100%; height: 80px; object-fit: contain; background: rgba(0,0,0,0.3); }
    .qv-rel-name { font-size: 0.72rem; font-weight: 600; color: var(--text-main); padding: 6px 8px 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .qv-rel-price { font-size: 0.72rem; color: var(--neon-cyan); font-weight: 700; padding: 0 8px 8px; }
  `]
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  totalProducts = 0;
  totalPages = 1;
  currentPage = 1;
  pageNumbers: number[] = [];
  selectedCategory = '';
  selectedBrand = '';
  minPrice: any = null;
  maxPrice: any = null;
  sortBy = '';
  searchQuery = '';
  pageTitle = 'All Products';

  categories: any[] = [];
  brands = ['Apple', 'Samsung', 'Sony', 'Dell', 'ASUS', 'LG'];
  isAdmin = false;
  quickViewProduct: any = null;
  qvQty = 1;
  qvRelated: any[] = [];

  constructor(private productService: ProductService, private cartService: CartService, private categoryService: CategoryService, private authService: AuthService, private route: ActivatedRoute, private router: Router, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();
    this.categoryService.getAll().subscribe({ next: cats => { this.categories = cats; }, error: () => { } });
    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || '';
      this.searchQuery = params['search'] || '';
      if (this.selectedCategory) this.pageTitle = this.selectedCategory;
      else if (this.searchQuery) this.pageTitle = `Search: "${this.searchQuery}"`;
      else this.pageTitle = 'All Products';
      this.currentPage = 1;
      this.loadProducts();
    });
  }

  loadProducts() {
    this.loading = true;
    const filters: any = { page: this.currentPage, limit: 12 };
    if (this.selectedCategory) filters.category = this.selectedCategory;
    if (this.selectedBrand) filters.brand = this.selectedBrand;
    if (this.minPrice !== null && this.minPrice !== undefined && this.minPrice !== '') filters.minPrice = this.minPrice;
    if (this.maxPrice !== null && this.maxPrice !== undefined && this.maxPrice !== '') filters.maxPrice = this.maxPrice;
    if (this.searchQuery) filters.search = this.searchQuery;

    this.productService.getProducts(filters).subscribe({
      next: res => {
        let prods = res.products || [];
        if (this.sortBy === 'price_asc') prods = prods.sort((a, b) => a.price - b.price);
        if (this.sortBy === 'price_desc') prods = prods.sort((a, b) => b.price - a.price);
        this.products = [...prods];
        this.totalProducts = res.total || 0;
        this.totalPages = res.pages || 1;
        this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => { console.error('Products error:', err); this.loading = false; this.cdr.detectChanges(); }
    });
  }

  setCategory(cat: string) { this.selectedCategory = this.selectedCategory === cat ? '' : cat; this.currentPage = 1; this.loadProducts(); }
  setBrand(b: string) { this.selectedBrand = this.selectedBrand === b ? '' : b; this.currentPage = 1; this.loadProducts(); }

  setPriceRange(min: any, max: any) {
    if (this.minPrice == min && this.maxPrice == max) {
      this.minPrice = null;
      this.maxPrice = null;
    } else {
      this.minPrice = min;
      this.maxPrice = max;
    }
    this.applyFilters();
  }

  applyFilters() { this.currentPage = 1; this.loadProducts(); }
  clearFilters() { 
    this.selectedCategory = ''; 
    this.selectedBrand = ''; 
    this.minPrice = null; 
    this.maxPrice = null; 
    this.searchQuery = ''; 
    this.pageTitle = 'All Products'; 
    this.loadProducts(); 
  }
  changePage(p: number) { this.currentPage = p; this.loadProducts(); window.scrollTo(0, 0); }
  getDiscount(p: Product) { return Math.round((1 - p.price / p.originalPrice) * 100); }
  addToCart(product: Product) {
    if (!this.authService.isLoggedIn()) {
      this.snackBar.open('Please Login to continue Shopping', 'Login', { duration: 3000, panelClass: 'warning-snack' })
        .onAction().subscribe(() => this.router.navigate(['/login']));
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.addToCart(product);
    this.snackBar.open(`${product.name} added!`, '✓', { duration: 2000, panelClass: 'success-snack' });
  }
  onImgError(e: any) { e.target.src = 'https://via.placeholder.com/400x300/1a1a2e/6366f1?text=Product'; }

  openQV(product: any) {
    this.quickViewProduct = product;
    this.qvQty = 1;
    document.body.style.overflow = 'hidden';
    this.productService.getProducts({ category: product.category, limit: '5' }).subscribe({
      next: res => {
        this.qvRelated = (res.products || []).filter((p: any) => p._id !== product._id).slice(0, 4);
        this.cdr.detectChanges();
      },
      error: () => { this.qvRelated = []; }
    });
  }

  closeQV() {
    this.quickViewProduct = null;
    this.qvRelated = [];
    document.body.style.overflow = '';
  }

  qvAddToCart() {
    if (!this.quickViewProduct) return;
    if (!this.authService.isLoggedIn()) {
      this.closeQV();
      this.snackBar.open('Please Login to continue Shopping', 'Login', { duration: 3000, panelClass: 'warning-snack' })
        .onAction().subscribe(() => this.router.navigate(['/login']));
      this.router.navigate(['/login']);
      return;
    }
    for (let i = 0; i < this.qvQty; i++) this.cartService.addToCart(this.quickViewProduct);
    this.snackBar.open(`${this.quickViewProduct.name} ×${this.qvQty} added!`, '✓', { duration: 2000, panelClass: 'success-snack' });
  }
}
