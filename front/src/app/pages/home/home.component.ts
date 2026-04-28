import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/models';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { RecentlyViewedService } from '../../services/recently-viewed.service';
import { CategoryService } from '../../services/category.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatSnackBarModule, MatIconModule, FormsModule],
  template: `
    <!-- SLIDER BANNER -->
    <section class="banner-slider">
      <div class="slider-container" [style.transform]="'translateX(-' + currentSlide * 100 + '%)'">
        <div class="slide" *ngFor="let banner of banners; let i = index">
          <img [src]="banner.img" [alt]="banner.title" />
          <div class="slide-content">
            <h2>{{ banner.title }}</h2>
            <p>{{ banner.subtitle }}</p>
            <a routerLink="/products" class="btn-primary">Shop Now →</a>
          </div>
        </div>
      </div>
      <!-- Slider Controls -->
      <button class="slider-btn prev-btn" (click)="prevSlide()">
        <mat-icon>chevron_left</mat-icon>
      </button>
      <button class="slider-btn next-btn" (click)="nextSlide()">
        <mat-icon>chevron_right</mat-icon>
      </button>
      <!-- Slider Dots -->
      <div class="slider-dots">
        <span
          class="dot"
          *ngFor="let b of banners; let i = index"
          [class.active]="currentSlide === i"
          (click)="goToSlide(i)"
        ></span>
      </div>
    </section>

    <!-- CATEGORIES -->
    <section class="section categories-section">
      <div class="container">
        <h2 class="section-title">Shop by Category</h2>
        <div class="categories-grid">
          <a
            *ngFor="let cat of categories"
            routerLink="/products"
            [queryParams]="{ category: cat.name }"
            class="cat-card"
          >
            <div class="cat-img-container" [class.has-img]="!!cat.image">
              <img *ngIf="cat.image" [src]="cat.image" [alt]="cat.name" class="cat-img" (error)="onImgError($event)" />
              <div class="cat-img-overlay" *ngIf="cat.image"></div>
              <span *ngIf="!cat.image" class="cat-emoji">{{ cat.icon }}</span>
            </div>
            <div class="cat-info">
              <span class="cat-name">{{ cat.name }}</span>
              <span class="cat-count" *ngIf="cat.productCount">{{cat.productCount}} Products</span>
            </div>
            <div class="cat-action">
              <mat-icon>arrow_forward</mat-icon>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- DEAL OF THE DAY -->
    <section class="section deal-section" *ngIf="dealProduct">
      <div class="container">
        <div class="deal-wrap">
          <div class="deal-img-col">
            <div class="deal-badge">Deal of the Day</div>
            <img
              [src]="dealProduct.images[0]"
              [alt]="dealProduct.name"
              (error)="onImgError($event)"
            />
          </div>
          <div class="deal-info-col">
            <h2 class="deal-title">{{ dealProduct.name }}</h2>
            <p class="deal-desc">{{ dealProduct.description | slice: 0 : 150 }}...</p>
            <div class="deal-price-row">
              <span class="deal-curr">₹{{ dealProduct.price | number: '1.0-0' }}</span>
              <span class="deal-orig" *ngIf="dealProduct.originalPrice > dealProduct.price"
                >₹{{ dealProduct.originalPrice | number: '1.0-0' }}</span
              >
            </div>

            <div class="countdown-wrap">
              <p class="cd-title">Hurry up! Offer ends in:</p>
              <div class="countdown">
                <div class="cd-box">
                  <span class="num">{{ hours }}</span
                  ><span class="lbl">Hours</span>
                </div>
                <div class="cd-box">
                  <span class="num">{{ minutes }}</span
                  ><span class="lbl">Mins</span>
                </div>
                <div class="cd-box">
                  <span class="num">{{ seconds }}</span
                  ><span class="lbl">Secs</span>
                </div>
              </div>
            </div>

            <div class="deal-actions">
              <button class="btn-primary deal-add-btn" (click)="addToCart(dealProduct)">
                <mat-icon>shopping_cart</mat-icon> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- BEST SELLERS -->
    <section class="section products-section pb-0">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Best Sellers</h2>
          <a routerLink="/products" [queryParams]="{ featured: 'true' }" class="view-all"
            >View all →</a
          >
        </div>
        <div class="products-grid" *ngIf="!loadingBS && bestSellers.length > 0">
          <ng-container
            *ngTemplateOutlet="productCards; context: { $implicit: bestSellers }"
          ></ng-container>
        </div>
        <div class="loading-wrap" *ngIf="loadingBS"><div class="apple-spinner"></div></div>
      </div>
    </section>

    <!-- NEW ARRIVALS -->
    <section class="section products-section pt-40">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">New Arrivals</h2>
          <a routerLink="/products" [queryParams]="{ sort: '-createdAt' }" class="view-all"
            >View all →</a
          >
        </div>
        <div class="products-grid" *ngIf="!loadingNA && newArrivals.length > 0">
          <ng-container
            *ngTemplateOutlet="productCards; context: { $implicit: newArrivals }"
          ></ng-container>
        </div>
        <div class="loading-wrap" *ngIf="loadingNA"><div class="apple-spinner"></div></div>
      </div>
    </section>

    <!-- RECENTLY VIEWED -->
    <section class="section products-section pt-40" *ngIf="recentProducts.length > 0">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Recently Viewed</h2>
          <button class="view-all" (click)="clearRecent()" style="background:none;border:none;cursor:pointer;">Clear all</button>
        </div>
        <div class="products-grid">
          <ng-container
            *ngTemplateOutlet="productCards; context: { $implicit: recentProducts }"
          ></ng-container>
        </div>
      </div>
    </section>

    <!-- REUSABLE PRODUCT CARDS -->
    <ng-template #productCards let-list>
      <div class="product-card" *ngFor="let product of list" (click)="goToProduct(product._id)">
        <div class="card-badge" *ngIf="product.badge">{{ product.badge }}</div>
        <div class="card-img-wrap">
          <img
            [src]="product.images[0]"
            [alt]="product.name"
            class="card-img"
            (error)="onImgError($event)"
          />
          <div class="card-overlay" *ngIf="!isAdmin">
            <button class="quick-add-btn" (click)="addToCart(product, $event)">
              <mat-icon>add_shopping_cart</mat-icon>
            </button>
          </div>
        </div>
        <div class="card-body">
          <h3 class="card-name">
            <a [routerLink]="['/products', product._id]">{{ product.name }}</a>
          </h3>
          <div class="card-price">
            <span class="price">₹{{ product.price | number: '1.0-0' }}</span>
            <span class="orig-price" *ngIf="product.originalPrice > product.price"
              >₹{{ product.originalPrice | number: '1.0-0' }}</span
            >
          </div>
        </div>
      </div>
    </ng-template>

    <!-- NEWSLETTER -->
    <section class="section nl-section">
      <div class="container nl-inner">
        <div class="nl-content">
          <mat-icon class="nl-icon">mark_email_unread</mat-icon>
          <h2>Subscribe to our Newsletter</h2>
          <p>Get the latest updates on new products and upcoming sales.</p>
        </div>
        <div class="nl-form">
          <input type="email" placeholder="Enter your email address" [(ngModel)]="nlEmail" />
          <button class="btn-primary" (click)="subscribe()">Subscribe</button>
        </div>
      </div>
    </section>

    <!-- PROMO STRIP -->
    <section class="promo-strip">
      <div class="container promo-inner">
        <div class="promo-text">
          <h2>🚀 Free Shipping on Orders Over ₹999</h2>
          <p>Fast delivery · Easy returns · 24/7 support</p>
        </div>
        <a routerLink="/products" class="btn-primary promo-btn">Shop Now →</a>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <span>⚡ ElectroStore</span>
          <p>Premium electronics, delivered to your door.</p>
        </div>
        <div class="footer-links">
          <div class="footer-col">
            <h4>Shop</h4>
            <a routerLink="/products" [queryParams]="{ category: 'Smartphones' }">Smartphones</a>
            <a routerLink="/products" [queryParams]="{ category: 'Laptops' }">Laptops</a>
            <a routerLink="/products" [queryParams]="{ category: 'Audio' }">Audio</a>
          </div>
          <div class="footer-col">
            <h4>Account</h4>
            <a routerLink="/login">Sign In</a>
            <a routerLink="/register">Register</a>
            <a routerLink="/cart">Cart</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container">
          <p>Copyright © 2024 ElectroStore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      /* GLOBAL */
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 24px;
      }
      .section {
        padding: 80px 0;
      }
      .pb-0 {
        padding-bottom: 20px;
      }
      .pt-40 {
        padding-top: 40px;
      }
      .section-title {
        font-size: 2.2rem;
        font-weight: 900;
        color: var(--text-main);
        letter-spacing: -1.5px;
        margin-bottom: 36px;
        background: linear-gradient(to right, #fff, var(--neon-cyan));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-shadow: none;
      }
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 36px;
      }
      .view-all {
        color: var(--neon-cyan);
        font-size: 0.95rem;
        font-weight: 500;
        text-decoration: none;
        transition: all 0.2s;
      }
      .view-all:hover {
        text-shadow: var(--glow-cyan);
      }

      /* SLIDER BANNER */
      .banner-slider {
        position: relative;
        width: 100%;
        height: 500px;
        overflow: hidden;
        background: var(--bg-dark);
      }
      .slider-container {
        display: flex;
        height: 100%;
        transition: transform 0.5s ease-in-out;
      }
      .slide {
        min-width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .slide img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 1;
      }
      .slide::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to right,
          rgba(0, 0, 0, 0.8) 0%,
          rgba(0, 0, 0, 0.2) 60%,
          transparent 100%
        );
        z-index: 2;
      }

      .slide-content {
        position: relative;
        z-index: 3;
        color: white;
        width: 100%;
        max-width: 1200px;
        padding: 0 40px;
        margin: 0 auto;
      }
      .slide-content h2 {
        font-size: clamp(2.5rem, 5vw, 4.5rem);
        font-weight: 800;
        line-height: 1.1;
        margin-bottom: 16px;
        letter-spacing: -1px;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        max-width: 600px;
      }
      .slide-content p {
        font-size: 1.2rem;
        margin-bottom: 30px;
        opacity: 0.9;
        text-shadow: 0 1px 5px rgba(0, 0, 0, 0.3);
        max-width: 500px;
      }
      .slide-content .btn-primary {
        background: var(--neon-cyan);
        color: #0a0a0f;
        font-weight: 700;
        padding: 14px 32px;
        font-size: 1rem;
        box-shadow: var(--glow-cyan);
        border: none;
        border-radius: 30px;
        display: inline-block;
        transition: all 0.2s;
        text-decoration: none;
      }
      .slide-content .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.8);
      }

      .slider-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 10;
        background: rgba(0, 0, 0, 0.5);
        border: 1px solid var(--border-color);
        color: var(--text-main);
        width: 50px;
        height: 50px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(4px);
        transition: all 0.2s;
      }
      .slider-btn:hover {
        background: rgba(0, 240, 255, 0.2);
        color: var(--neon-cyan);
        border-color: var(--neon-cyan);
        transform: translateY(-50%) scale(1.1);
        box-shadow: var(--glow-cyan);
      }
      .prev-btn {
        left: 20px;
      }
      .next-btn {
        right: 20px;
      }
      .slider-btn mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }

      .slider-dots {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
        display: flex;
        gap: 8px;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.2);
        cursor: pointer;
        transition: all 0.3s;
      }
      .dot.active {
        background: var(--neon-cyan);
        box-shadow: var(--glow-cyan);
        width: 24px;
        border-radius: 5px;
      }
      .categories-section {
        background: var(--bg-dark);
      }
      .categories-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 24px;
        margin-top: 40px;
      }
      .cat-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        background: rgba(255, 255, 255, 0.02);
        backdrop-filter: blur(15px);
        -webkit-backdrop-filter: blur(15px);
        border-radius: 28px;
        border: 1px solid rgba(255, 255, 255, 0.06);
        padding: 24px 16px;
        text-decoration: none;
        color: var(--text-main);
        transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
        position: relative;
        overflow: hidden;
      }
      .cat-card::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at top right, rgba(0, 240, 255, 0.1), transparent 70%);
        opacity: 0;
        transition: opacity 0.4s;
      }
      .cat-card:hover {
        background: rgba(255, 255, 255, 0.07);
        border-color: rgba(0, 240, 255, 0.3);
        transform: translateY(-8px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 240, 255, 0.1);
      }
      .cat-card:hover::before {
        opacity: 1;
      }
      .cat-img-container {
        width: 100px;
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        overflow: hidden;
        margin-bottom: 4px;
        transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
        position: relative;
        z-index: 2;
      }
      .cat-img-container.has-img {
        background: rgba(0, 0, 0, 0.2);
        border-color: rgba(176, 38, 255, 0.2);
      }
      .cat-card:hover .cat-img-container {
        transform: scale(1.05) rotate(2deg);
        border-color: var(--neon-cyan);
        box-shadow: 0 10px 25px rgba(0, 240, 255, 0.2);
      }
      .cat-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .cat-card:hover .cat-img {
        transform: scale(1.1);
      }
      .cat-img-overlay {
        position: absolute; inset: 0;
        background: linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.4));
        opacity: 0; transition: opacity 0.4s;
      }
      .cat-card:hover .cat-img-overlay { opacity: 1; }
      .cat-info {
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        transition: transform 0.4s; z-index: 2;
      }
      .cat-name {
        font-size: 1.1rem; font-weight: 800; color: #fff;
        letter-spacing: -0.2px; text-shadow: 0 2px 10px rgba(0,0,0,0.3);
      }
      .cat-count { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      .cat-action {
        width: 36px; height: 36px; border-radius: 50%;
        background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transform: translateY(10px); transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
        color: var(--neon-cyan); margin-top: 4px; z-index: 2;
      }
      .cat-card:hover .cat-action { opacity: 1; transform: translateY(0); background: rgba(0,240,255,0.1); border-color: var(--neon-cyan); box-shadow: var(--glow-cyan); }
      .cat-action mat-icon { font-size: 18px; width: 18px; height: 18px; }
      .cat-emoji {
        font-size: 3rem;
        filter: drop-shadow(0 5px 15px rgba(0,0,0,0.3));
        transition: transform 0.4s;
      }
      .cat-card:hover .cat-emoji {
        transform: scale(1.1) rotate(-5deg);
      }
      .cat-name {
        font-size: 1.1rem;
        font-weight: 800;
        text-align: center;
        letter-spacing: -0.02em;
        position: relative;
        z-index: 2;
        color: var(--text-main);
        text-transform: capitalize;
      }
      .cat-arrow {
        position: absolute;
        bottom: 20px;
        right: 20px;
        font-size: 1.2rem;
        color: var(--neon-cyan);
        opacity: 0;
        transform: translateX(-10px);
        transition: all 0.3s;
      }
      .cat-card:hover .cat-arrow {
        opacity: 1;
        transform: translateX(0);
      }

      /* DEAL OF THE DAY */
      .deal-section {
        background: var(--bg-dark);
        padding: 60px 0;
      }
      .deal-wrap {
        display: flex;
        background: var(--surface-dark);
        border: 1px solid var(--border-color);
        border-radius: 24px;
        overflow: hidden;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
      }
      .deal-img-col {
        flex: 1;
        background: rgba(0,0,0,0.3);
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px;
      }
      .deal-img-col img {
        max-width: 100%;
        max-height: 350px;
        object-fit: contain;
      }
      .deal-badge {
        position: absolute;
        top: 20px;
        left: 20px;
        background: var(--neon-pink);
        color: white;
        padding: 6px 14px;
        border-radius: 20px;
        font-weight: 800;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        box-shadow: var(--glow-pink);
      }
      .deal-info-col {
        flex: 1;
        padding: 40px 50px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .deal-title {
        font-size: 2rem;
        font-weight: 800;
        color: var(--text-main);
        line-height: 1.2;
        margin-bottom: 12px;
        text-shadow: 0 0 10px rgba(255,255,255,0.1);
      }
      .deal-desc {
        color: var(--text-muted);
        font-size: 1.05rem;
        line-height: 1.6;
        margin-bottom: 24px;
      }
      .deal-price-row {
        display: flex;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 32px;
      }
      .deal-curr {
        font-size: 2.5rem;
        font-weight: 800;
        color: var(--neon-cyan);
        letter-spacing: -1px;
        text-shadow: var(--glow-cyan);
      }
      .deal-orig {
        font-size: 1.2rem;
        color: var(--text-muted);
        text-decoration: line-through;
      }

      .countdown-wrap {
        background: rgba(0,0,0,0.2);
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 32px;
      }
      .cd-title {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--neon-pink);
        margin-bottom: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        text-shadow: var(--glow-pink);
      }
      .countdown {
        display: flex;
        gap: 16px;
      }
      .cd-box {
        background: var(--surface-elevated);
        border: 1px solid var(--border-color);
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-shadow: inset 0 0 10px rgba(0,0,0,0.5);
      }
      .cd-box .num {
        font-size: 1.4rem;
        font-weight: 800;
        color: var(--text-main);
        line-height: 1;
        margin-bottom: 2px;
      }
      .cd-box .lbl {
        font-size: 0.7rem;
        color: var(--neon-cyan);
        text-transform: uppercase;
        font-weight: 700;
      }

      .deal-add-btn {
        background: var(--neon-pink);
        color: white;
        font-weight: 800;
        border: none;
        border-radius: 30px;
        box-shadow: var(--glow-pink);
        font-size: 1.05rem;
        padding: 16px 32px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .deal-add-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 0 25px rgba(255, 0, 60, 0.8);
      }

      /* PRODUCTS */
      .products-section {
        background: var(--bg-dark);
      }
      .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 20px;
      }
      .product-card {
        background: var(--surface-dark);
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        border: 1px solid var(--border-color);
        transition: all 0.3s;
        position: relative;
        cursor: pointer;
      }
      .product-card:hover {
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.8), var(--glow-purple);
        border-color: var(--neon-purple);
        transform: translateY(-4px);
      }
      .card-badge {
        position: absolute;
        top: 14px;
        left: 14px;
        z-index: 2;
        background: var(--neon-pink);
        color: white;
        padding: 3px 10px;
        border-radius: 20px;
        font-size: 0.72rem;
        font-weight: 800;
        box-shadow: var(--glow-pink);
      }
      .card-img-wrap {
        height: 210px;
        background: rgba(0,0,0,0.3);
        position: relative;
        overflow: hidden;
      }
      .card-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        transition: transform 0.4s;
      }
      .product-card:hover .card-img {
        transform: scale(1.04);
      }
      .card-overlay {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s;
      }
      .product-card:hover .card-overlay {
        opacity: 1;
      }
      .quick-add-btn {
        background: rgba(10, 10, 15, 0.8);
        border: 1px solid var(--neon-cyan);
        color: var(--neon-cyan);
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
        transition: all 0.2s;
        backdrop-filter: blur(4px);
      }
      .quick-add-btn:hover {
        transform: scale(1.1);
        background: var(--neon-cyan);
        color: #0a0a0f;
        box-shadow: var(--glow-cyan);
      }
      .card-body {
        padding: 18px 20px;
      }
      .card-name {
        font-size: 0.95rem;
        font-weight: 600;
        margin-bottom: 8px;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .card-name a {
        color: var(--text-main);
        text-decoration: none;
        transition: color 0.2s;
      }
      .card-name a:hover {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .card-price {
        display: flex;
        align-items: baseline;
        gap: 8px;
      }
      .price {
        font-size: 1.15rem;
        font-weight: 800;
        color: var(--text-main);
      }
      .orig-price {
        font-size: 0.85rem;
        color: var(--text-muted);
        text-decoration: line-through;
      }

      /* NEWSLETTER */
      .nl-section {
        background: #0d0d1a;
        padding: 80px 0;
        color: white;
      }
      .nl-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 40px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        padding: 48px 60px;
        border-radius: 24px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      }
      .nl-icon {
        font-size: 48px !important;
        width: 48px;
        height: 48px;
        color: #6366f1;
        margin-bottom: 16px;
      }
      .nl-content {
        flex: 1;
        min-width: 300px;
      }
      .nl-content h2 {
        font-size: 2rem;
        font-weight: 800;
        margin-bottom: 8px;
        letter-spacing: -0.5px;
      }
      .nl-content p {
        color: rgba(255, 255, 255, 0.6);
        font-size: 1.05rem;
        line-height: 1.5;
      }
      .nl-form {
        flex: 1;
        min-width: 300px;
        display: flex;
        gap: 12px;
      }
      .nl-form input {
        flex: 1;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 980px;
        padding: 0 24px;
        color: white;
        font-size: 1rem;
        transition: border-color 0.2s;
        outline: none;
      }
      .nl-form input:focus {
        border-color: #6366f1;
        background: rgba(255, 255, 255, 0.1);
      }
      .nl-form input::placeholder {
        color: rgba(255, 255, 255, 0.4);
      }
      .nl-form .btn-primary {
        background: linear-gradient(135deg, #6366f1, #a855f7);
        border: none;
        padding: 16px 32px;
      }
      .nl-form .btn-primary:hover {
        opacity: 0.9;
        transform: translateY(-1px);
        box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
      }

      /* LOADING */
      .loading-wrap {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      .apple-spinner {
        width: 36px;
        height: 36px;
        border: 2.5px solid rgba(0, 0, 0, 0.1);
        border-top-color: #0071e3;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
      }

      /* PROMO */
      .promo-strip {
        background: linear-gradient(135deg, #0a0a0f, #14141d);
        border-top: 1px solid var(--border-color);
        border-bottom: 1px solid var(--border-color);
        padding: 40px 0;
        box-shadow: inset 0 0 40px rgba(0,240,255,0.05);
      }
      .promo-inner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 20px;
      }
      .promo-text h2 {
        font-size: 1.5rem;
        font-weight: 800;
        color: var(--neon-cyan);
        margin-bottom: 6px;
        text-shadow: var(--glow-cyan);
      }
      .promo-text p {
        color: var(--text-muted);
        font-size: 0.95rem;
      }
      .promo-btn {
        background: transparent;
        border: 1px solid var(--neon-cyan);
        color: var(--neon-cyan);
        font-weight: 700;
        box-shadow: var(--glow-cyan);
        padding: 12px 28px;
        border-radius: 30px;
        text-decoration: none;
        transition: all 0.2s;
      }
      .promo-btn:hover {
        background: rgba(0, 240, 255, 0.1);
        transform: translateY(-2px);
      }

      /* FOOTER */
      .footer {
        background: var(--bg-dark);
        border-top: 1px solid var(--border-color);
        padding: 60px 0 0;
      }
      .footer-inner {
        display: flex;
        gap: 60px;
        flex-wrap: wrap;
        margin-bottom: 40px;
      }
      .footer-brand {
        flex: 2;
      }
      .footer-brand span {
        font-size: 1.1rem;
        font-weight: 800;
        color: var(--text-main);
        text-shadow: var(--glow-cyan);
      }
      .footer-brand p {
        color: var(--text-muted);
        margin-top: 8px;
        font-size: 0.9rem;
        line-height: 1.6;
        max-width: 300px;
      }
      .footer-links {
        flex: 1;
        display: flex;
        gap: 48px;
        flex-wrap: wrap;
      }
      .footer-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .footer-col h4 {
        font-size: 0.78rem;
        font-weight: 800;
        color: var(--text-main);
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 4px;
      }
      .footer-col a {
        color: var(--text-muted);
        font-size: 0.88rem;
        text-decoration: none;
        transition: color 0.2s;
      }
      .footer-col a:hover {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .footer-bottom {
        border-top: 1px solid var(--border-color);
        padding: 20px 0;
      }
      .footer-bottom p {
        color: var(--text-muted);
        font-size: 0.82rem;
      }

      @keyframes floatUp {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-12px);
        }
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 900px) {
        .hero-visual {
          display: none;
        }
        .deal-wrap {
          flex-direction: column;
        }
        .nl-inner {
          flex-direction: column;
          padding: 32px 24px;
          text-align: center;
        }
        .nl-form {
          width: 100%;
          flex-direction: column;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit, OnDestroy {
  bestSellers: Product[] = [];
  newArrivals: Product[] = [];
  recentProducts: Product[] = [];
  dealProduct: Product | null = null;
  categories: any[] = [];
  nlEmail = '';

  loadingBS = true;
  loadingNA = true;
  isAdmin = false;


  // Banner Slider array
  banners = [
    {
      img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=2000&q=80',
      title: 'iPhone 15 Pro Max',
      subtitle: 'Titanium. So strong. So light. So Pro.',
    },
    {
      img: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=2000&q=80',
      title: 'Samsung Galaxy S24 Ultra',
      subtitle: 'Galaxy AI is here. Welcome to the era of mobile AI.',
    },
    {
      img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=2000&q=80',
      title: 'Next-Gen Laptops',
      subtitle: 'Unleash your productivity with M3 Power.',
    },
    {
      img: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=2000&q=80',
      title: 'PlayStation 5',
      subtitle: 'Play Has No Limits™',
    },
    {
      img: 'https://images.unsplash.com/photo-1590658268037-6f1082c3dc8c?auto=format&fit=crop&w=2000&q=80',
      title: 'Premium Earbuds',
      subtitle: 'Immersive sound. Active Noise Cancellation.',
    },
  ];
  currentSlide = 0;
  slideInterval: any;

  // Countdown timer
  timer: any;
  hours = 12;
  minutes = 34;
  seconds = 59;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private http: HttpClient,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private recentlyViewedService: RecentlyViewedService,
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();

    this.startSlider();

    // Best Sellers (Featured items)
    this.productService.getProducts({ featured: 'true', limit: '4' }).subscribe({
      next: (res) => {
        this.bestSellers = res.products || [];
        this.loadingBS = false;

        // Use first best seller as Deal of the Day for demo
        if (this.bestSellers.length > 0) {
          this.dealProduct = this.bestSellers[0];
          this.startCountdown();
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingBS = false;
      },
    });

    // New Arrivals
    this.productService.getProducts({ sort: '-createdAt', limit: '4' }).subscribe({
      next: (res) => {
        this.newArrivals = res.products || [];
        this.loadingNA = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingNA = false;
      },
    });

    // Categories
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.categories = cats.filter((c) => !c.parentCategory);
        this.cdr.detectChanges();
      },
      error: () => {},
    });

    // Recently Viewed — reload whenever user changes (login/logout)
    this.authService.user$.subscribe(() => {
      this.recentlyViewedService.refreshForUser();
      this.loadRecentProducts();
    });
  }

  loadRecentProducts() {
    const ids = this.recentlyViewedService.getRecentProducts();
    if (ids.length === 0) {
      this.recentProducts = [];
      return;
    }

    const obs = ids.map(id => 
      this.productService.getProduct(id).pipe(
        catchError(() => of(null))
      )
    );

    forkJoin(obs).subscribe(prods => {
      this.recentProducts = prods.filter(p => p !== null) as Product[];
      this.cdr.detectChanges();
    });
  }

  clearRecent() {
    this.recentlyViewedService.clearRecentProducts();
    this.recentProducts = [];
    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
    if (this.slideInterval) clearInterval(this.slideInterval);
  }

  // Slider Logic
  startSlider() {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.banners.length;
    this.cdr.detectChanges();
  }

  prevSlide() {
    this.currentSlide = (this.currentSlide - 1 + this.banners.length) % this.banners.length;
    this.cdr.detectChanges();
  }

  goToSlide(index: number) {
    this.currentSlide = index;
    // reset interval when manually clicked
    clearInterval(this.slideInterval);
    this.startSlider();
    this.cdr.detectChanges();
  }

  startCountdown() {
    let totals = this.hours * 3600 + this.minutes * 60 + this.seconds;
    this.timer = setInterval(() => {
      if (totals <= 0) {
        clearInterval(this.timer);
        return;
      }
      totals--;
      this.hours = Math.floor(totals / 3600);
      this.minutes = Math.floor((totals % 3600) / 60);
      this.seconds = Math.floor(totals % 60);
      this.cdr.detectChanges();
    }, 1000);
  }

  addToCart(product: Product, event?: Event) {
    if (event) event.stopPropagation();
    if (!this.authService.isLoggedIn()) {
      this.snackBar.open('Please Login to continue Shopping', 'Login', { duration: 3000, panelClass: 'warning-snack' })
        .onAction().subscribe(() => this.router.navigate(['/login']));
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.addToCart(product);
    this.snackBar.open(`${product.name} added to cart`, '✓', {
      duration: 2500,
      panelClass: 'success-snack',
    });
  }

  goToProduct(id: string) {
    this.router.navigate(['/products', id]);
  }

  subscribe() {
    if (!this.nlEmail || !this.nlEmail.includes('@')) {
      this.snackBar.open('Please enter a valid email', 'Close', { duration: 3000 });
      return;
    }
    this.snackBar.open('Thanks for subscribing!', '🎉', {
      duration: 3000,
      panelClass: 'success-snack',
    });
    this.nlEmail = '';
  }

  onImgError(e: any) {
    e.target.src = 'https://via.placeholder.com/400x300/f5f5f7/0071e3?text=Product';
  }
}
