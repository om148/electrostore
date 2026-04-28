import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, FormsModule],
  template: `
    <div class="cart-page">
      <div class="cart-container">
        <h1 class="page-title"><mat-icon>shopping_cart</mat-icon> My Cart</h1>

        <div class="cart-layout" *ngIf="items.length > 0">
          <!-- LEFT: ITEMS -->
          <div class="cart-items">
            <div class="cart-item" *ngFor="let item of items">
              <img [src]="item.product.images[0]" [alt]="item.product.name" class="item-img" (error)="onImgError($event)" />
              <div class="item-details">
                <div class="item-brand">{{item.product.brand}}</div>
                <h3 class="item-name">
                  <a [routerLink]="['/products', item.product._id]">{{item.product.name}}</a>
                </h3>
                <div class="item-price">₹{{item.product.price | number:'1.0-0'}}</div>
              </div>
              <div class="item-controls">
                <div class="qty-control">
                  <button mat-icon-button (click)="decrease(item)" class="qty-btn">
                    <mat-icon>{{item.qty === 1 ? 'delete_outline' : 'remove'}}</mat-icon>
                  </button>
                  <span class="qty">{{item.qty}}</span>
                  <button mat-icon-button (click)="increase(item)" class="qty-btn" [disabled]="item.qty >= item.product.stock">
                    <mat-icon>add</mat-icon>
                  </button>
                </div>
                <div class="item-total">₹{{item.product.price * item.qty | number:'1.0-0'}}</div>
              </div>
            </div>
          </div>

          <!-- RIGHT: SUMMARY -->
          <div class="cart-summary">
            <h2>Order Summary</h2>
            <div class="summary-row"><span>Subtotal ({{totalItems}} items)</span><span>₹{{subtotal | number:'1.2-2'}}</span></div>
            <div class="summary-row"><span>Shipping</span><span class="free" *ngIf="subtotal >= 999">FREE</span><span *ngIf="subtotal < 999">₹99</span></div>
            <div class="summary-divider"></div>
            <div class="summary-total"><span>Total</span><span>₹{{total | number:'1.2-2'}}</span></div>

            <div class="coupon-box">
              <input type="text" [(ngModel)]="couponCode" placeholder="Promo code" class="coupon-input" [disabled]="discount > 0" />
              <button class="coupon-btn" (click)="applyCoupon()" [disabled]="discount > 0 || !couponCode">Apply</button>
            </div>
            <div class="coupon-msg" *ngIf="discount > 0"><mat-icon>check_circle</mat-icon> 10% Discount applied!</div>

            <div class="free-shipping-notice" *ngIf="subtotal < 999">Add ₹{{(999 - subtotal) | number:'1.0-0'}} more for FREE shipping!</div>
            <button mat-raised-button class="checkout-btn" (click)="checkout()">
              <mat-icon>lock</mat-icon> Secure Checkout
            </button>
            <a routerLink="/products" mat-button class="continue-btn">
              <mat-icon>arrow_back</mat-icon> Continue Shopping
            </a>
          </div>
        </div>

        <!-- EMPTY CART -->
        <div class="empty-cart" *ngIf="items.length === 0">
          <div class="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <a routerLink="/products" mat-raised-button class="shop-btn">Start Shopping</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-page { background: var(--bg-dark); min-height: calc(100vh - 70px); padding: 40px 24px; }
    .cart-container { max-width: 1200px; margin: 0 auto; }
    .page-title { display: flex; align-items: center; gap: 12px; font-size: 2rem; font-weight: 800; color: var(--text-main); margin-bottom: 36px; text-shadow: var(--glow-cyan); }
    .cart-layout { display: grid; grid-template-columns: 1fr 360px; gap: 32px; }
    .cart-items { display: flex; flex-direction: column; gap: 16px; }
    .cart-item {
      display: flex; align-items: center; gap: 20px;
      background: var(--surface-dark); border: 1px solid var(--border-color);
      border-radius: 16px; padding: 20px; transition: border-color 0.2s; box-shadow: 0 4px 15px rgba(0,0,0,0.3);
    }
    .cart-item:hover { border-color: var(--neon-cyan); box-shadow: 0 4px 15px rgba(0,240,255,0.1); }
    .item-img { width: 100px; height: 100px; object-fit: contain; border-radius: 12px; background: rgba(0,0,0,0.3); flex-shrink: 0; }
    .item-details { flex: 1; min-width: 0; }
    .item-brand { color: var(--neon-cyan); font-size: 0.75rem; font-weight: 800; text-transform: uppercase; margin-bottom: 4px; }
    .item-name { font-size: 1rem; font-weight: 600; margin-bottom: 8px; }
    .item-name a { color: var(--text-main); text-decoration: none; transition: color 0.2s; }
    .item-name a:hover { color: var(--neon-cyan); text-shadow: var(--glow-cyan); }
    .item-price { color: var(--text-muted); font-size: 0.9rem; }
    .item-controls { display: flex; flex-direction: column; align-items: flex-end; gap: 12px; flex-shrink: 0; }
    .qty-control { display: flex; align-items: center; gap: 6px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); border-radius: 10px; padding: 4px; }
    .qty-btn { color: var(--text-muted) !important; transition: color 0.2s !important; }
    .qty-btn:hover { color: var(--neon-cyan) !important; text-shadow: var(--glow-cyan); }
    .qty { font-size: 1.1rem; font-weight: 800; color: var(--text-main); min-width: 28px; text-align: center; }
    .item-total { font-size: 1.2rem; font-weight: 800; color: var(--text-main); }
    .cart-summary {
      background: var(--surface-dark); border: 1px solid var(--border-color); box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      border-radius: 20px; padding: 28px; height: fit-content; position: sticky; top: 90px;
    }
    .cart-summary h2 { color: var(--text-main); font-size: 1.3rem; font-weight: 800; margin-bottom: 24px; text-shadow: 0 0 5px rgba(255,255,255,0.1); }
    .summary-row { display: flex; justify-content: space-between; color: var(--text-muted); font-size: 0.95rem; margin-bottom: 14px; }
    .free { color: #4ade80; font-weight: 700; text-shadow: 0 0 5px rgba(74,222,128,0.5); }
    .summary-divider { height: 1px; background: var(--border-color); margin: 16px 0; }
    .summary-total { display: flex; justify-content: space-between; color: var(--text-main); font-size: 1.2rem; font-weight: 800; margin-bottom: 20px; text-shadow: var(--glow-cyan); }
    
    .coupon-box { display: flex; gap: 8px; margin-bottom: 12px; }
    .coupon-input { flex: 1; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); border-radius: 10px; padding: 10px 14px; color: var(--text-main); font-size: 0.95rem; outline: none; transition: 0.2s; }
    .coupon-input:focus { border-color: var(--neon-cyan); box-shadow: inset 0 0 5px rgba(0,240,255,0.2); }
    .coupon-input:disabled { opacity: 0.5; cursor: not-allowed; }
    .coupon-btn { background: var(--surface-light); color: var(--neon-cyan); border: 1px solid var(--neon-cyan); padding: 0 16px; border-radius: 10px; font-weight: 700; cursor: pointer; transition: 0.2s; box-shadow: 0 0 10px rgba(0,240,255,0.1); }
    .coupon-btn:hover:not(:disabled) { background: var(--neon-cyan); color: #0a0a0f; box-shadow: var(--glow-cyan); }
    .coupon-btn:disabled { opacity: 0.5; cursor: not-allowed; border-color: var(--border-color); color: var(--text-muted); box-shadow: none; }
    .coupon-msg { display: flex; align-items: center; gap: 6px; color: #4ade80; font-size: 0.85rem; margin-bottom: 16px; font-weight: 600; text-shadow: 0 0 5px rgba(74,222,128,0.4); }
    .coupon-msg mat-icon { font-size: 16px !important; width: 16px; height: 16px; }

    .free-shipping-notice { background: rgba(0,240,255,0.1); border: 1px solid rgba(0,240,255,0.3); border-radius: 8px; padding: 10px 14px; font-size: 0.82rem; color: var(--neon-cyan); margin-bottom: 16px; text-shadow: 0 0 5px rgba(0,240,255,0.3); }
    .checkout-btn { width: 100%; background: var(--neon-purple) !important; color: white !important; font-weight: 800 !important; box-shadow: var(--glow-purple) !important; padding: 14px !important; border-radius: 12px !important; font-size: 1rem !important; margin-bottom: 10px !important; transition: all 0.2s !important; }
    .checkout-btn:hover { background: #b050f7 !important; box-shadow: 0 0 25px rgba(168, 85, 247, 0.8) !important; }
    .continue-btn { width: 100%; color: var(--text-muted) !important; transition: color 0.2s !important; }
    .continue-btn:hover { color: var(--neon-cyan) !important; text-shadow: var(--glow-cyan); }
    .empty-cart { text-align: center; padding: 100px 0; }
    .empty-icon { font-size: 80px; margin-bottom: 16px; filter: drop-shadow(0 0 20px rgba(0,240,255,0.2)); }
    .empty-cart h2 { font-size: 2rem; color: var(--text-main); margin-bottom: 12px; text-shadow: 0 0 10px rgba(255,255,255,0.1); }
    .empty-cart p { color: var(--text-muted); margin-bottom: 32px; }
    .shop-btn { background: var(--neon-cyan) !important; color: #0a0a0f !important; padding: 14px 36px !important; border-radius: 50px !important; font-size: 1rem !important; font-weight: 800 !important; box-shadow: var(--glow-cyan) !important; transition: all 0.2s !important; }
    .shop-btn:hover { transform: translateY(-2px); box-shadow: 0 0 25px rgba(0, 240, 255, 0.8) !important; }
    @media (max-width: 900px) { .cart-layout { grid-template-columns: 1fr; } }
  `]
})
export class CartComponent implements OnInit {
  items: CartItem[] = [];
  totalItems = 0;
  subtotal = 0;
  tax = 0;
  shipping = 0;
  total = 0;

  couponCode = '';
  discount = 0; // monetary discount amount

  constructor(private cartService: CartService, private router: Router, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.cartService.cart$.subscribe(() => {
      this.discount = 0; // reset discount on cart change
      this.calcTotals();
    });
    this.calcTotals();
  }

  calcTotals() {
    this.items = this.cartService.getItems();
    this.totalItems = this.cartService.getCount();
    this.subtotal = this.cartService.getTotal();
    this.shipping = this.subtotal >= 999 ? 0 : 99;

    // Apply discount
    if (this.couponCode === 'ELECTRO10' || this.couponCode === 'DISCOUNT10') {
      this.discount = this.subtotal * 0.1;
    } else {
      this.discount = 0;
    }

    let subtotalAfterDiscount = this.subtotal - this.discount;
    this.total = subtotalAfterDiscount + this.shipping;
  }

  applyCoupon() {
    const code = this.couponCode.trim().toUpperCase();
    if (code === 'ELECTRO10' || code === 'DISCOUNT10') {
      this.couponCode = code;
      this.calcTotals();
      this.snackBar.open('Coupon applied successfully!', 'Close', { duration: 3000, panelClass: 'success-snack' });
    } else {
      this.snackBar.open('Invalid coupon code.', 'Close', { duration: 3000 });
      this.couponCode = '';
    }
  }

  decrease(item: CartItem) {
    if (item.qty === 1) this.cartService.removeFromCart(item.product._id);
    else this.cartService.updateQty(item.product._id, item.qty - 1);
  }

  increase(item: CartItem) { this.cartService.updateQty(item.product._id, item.qty + 1); }

  checkout() { this.router.navigate(['/checkout']); }

  onImgError(e: any) { e.target.src = 'https://via.placeholder.com/150x150/1a1a2e/6366f1?text=P'; }
}
