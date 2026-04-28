import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatSnackBarModule],
  template: `
    <main class="checkout-main">
      <!-- Breadcrumbs -->
      <nav class="breadcrumb">
        <a routerLink="/cart" class="link-cart">Cart</a>
        <span class="material-symbols-outlined separator">chevron_right</span>
        <span class="current-page">Checkout</span>
        <span class="material-symbols-outlined separator">chevron_right</span>
        <span class="next-page">Confirmation</span>
      </nav>

      <div class="checkout-header">
        <h1 class="page-title">Checkout</h1>
        <div class="secure-badge">
          <span class="material-symbols-outlined">lock</span>
          <p>Secure encrypted transaction</p>
        </div>
      </div>

      <div class="checkout-grid">
        <!-- Form Section -->
        <div class="form-section">
          
          <!-- Shipping Section -->
          <section [formGroup]="shippingForm" class="form-group-section">
            <div class="section-title">
              <span class="step-num">1</span>
              <h2>Shipping Information</h2>
            </div>
            
            <div class="input-grid">
              <div class="col-full">
                <label>Full Name</label>
                <input formControlName="fullName" type="text" placeholder="John Doe" />
              </div>
              <div class="col-full">
                <label>Street Address</label>
                <input formControlName="address" type="text" placeholder="123 Electric Ave" />
              </div>
              <div>
                <label>City</label>
                <input formControlName="city" type="text" placeholder="New York" />
              </div>
              <div>
                <label>Postal Code</label>
                <input formControlName="postalCode" type="text" placeholder="10001" />
              </div>
              <div class="col-full">
                <label>Country</label>
                <input formControlName="country" type="text" placeholder="United States" />
              </div>
            </div>
          </section>

          <!-- Payment Section -->
          <section [formGroup]="paymentForm" class="form-group-section">
            <div class="section-title">
              <span class="step-num">2</span>
              <h2>Payment Method</h2>
            </div>
            
            <div class="payment-options">
              <!-- Credit Card Option -->
              <label class="payment-method hover-style"
                     [class.selected]="paymentForm.get('method')?.value === 'Card'">
                <input type="radio" formControlName="method" value="Card" />
                <div class="pm-info">
                  <div class="pm-row">
                    <span>Credit Card</span>
                    <span class="material-symbols-outlined icon-faded">credit_card</span>
                  </div>
                </div>
              </label>

              <div *ngIf="paymentForm.get('method')?.value === 'Card'" class="cc-details box-gray">
                <div class="col-full">
                  <label>Card Number</label>
                  <input type="text" placeholder="**** **** **** 1234" />
                </div>
                <div>
                  <label>Expiry Date</label>
                  <input type="text" placeholder="MM / YY" />
                </div>
                <div>
                  <label>CVC</label>
                  <input type="password" placeholder="123" />
                </div>
              </div>

              <!-- PayPal Option -->
              <label class="payment-method hover-style"
                     [class.selected]="paymentForm.get('method')?.value === 'PayPal'">
                <input type="radio" formControlName="method" value="PayPal" />
                <div class="pm-info">
                  <div class="pm-row">
                    <span>PayPal</span>
                    <span class="material-symbols-outlined icon-faded">account_balance_wallet</span>
                  </div>
                </div>
              </label>

              <!-- COD Option -->
              <label class="payment-method hover-style"
                     [class.selected]="paymentForm.get('method')?.value === 'COD'">
                <input type="radio" formControlName="method" value="COD" />
                <div class="pm-info">
                  <div class="pm-row">
                    <span>Cash on Delivery</span>
                    <span class="material-symbols-outlined icon-faded">payments</span>
                  </div>
                </div>
              </label>
            </div>
          </section>

          <button (click)="placeOrder()" [disabled]="placing || shippingForm.invalid || paymentForm.invalid" 
                  class="btn-checkout">
            <span class="material-symbols-outlined" *ngIf="placing">hourglass_empty</span>
            {{ placing ? 'Processing...' : 'Complete Purchase' }}
          </button>
        </div>

        <!-- Summary Section -->
        <div class="summary-section">
          <div class="summary-box">
            <h2 class="summary-title">Order Summary</h2>
            
            <!-- Items List -->
            <div class="items-list">
              <div class="cart-item" *ngFor="let item of cartItems">
                <div class="item-img">
                  <img [src]="item.product.images[0]" (error)="onImgError($event)" [alt]="item.product.name" />
                </div>
                <div class="item-info">
                  <h3>{{item.product.name}}</h3>
                  <p>Qty: {{item.qty}}</p>
                </div>
                <span class="item-price">{{item.product.price * item.qty | currency:'INR':'symbol':'1.0-0'}}</span>
              </div>
            </div>
            
            <div class="totals-block">
              <div class="total-row">
                <span>Subtotal</span>
                <span>{{subtotal | currency:'INR':'symbol':'1.0-0'}}</span>
              </div>
              <div class="total-row">
                <span>Shipping</span>
                <span *ngIf="shipping === 0" class="text-free">Free</span>
                <span *ngIf="shipping > 0">{{shipping | currency:'INR':'symbol':'1.0-0'}}</span>
              </div>
              <div class="total-row" *ngIf="tax > 0">
                <span>Tax (Estimated)</span>
                <span>{{tax | currency:'INR':'symbol':'1.0-0'}}</span>
              </div>
              
              <div class="final-total">
                <span>Total</span>
                <span class="highlight-total">{{total | currency:'INR':'symbol':'1.0-0'}}</span>
              </div>
            </div>
            
            <div class="guarantee-box">
              <span class="material-symbols-outlined verified-icon">verified_user</span>
              <div class="guarantee-text">
                <p class="gt-title">Money Back Guarantee</p>
                <p class="gt-sub">30-day hassle-free returns on all products</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .checkout-main { max-width: 1200px; margin: 0 auto; padding: 40px 24px; min-height: 80vh; color: var(--text-main); }
    
    /* Breadcrumb */
    .breadcrumb { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 0.95rem; margin-bottom: 32px; color: var(--text-muted); }
    .link-cart { color: var(--neon-cyan); font-weight: 500; text-decoration: none; transition: color 0.2s; }
    .link-cart:hover { color: var(--neon-pink); text-shadow: var(--glow-pink); text-decoration: underline; }
    .current-page { color: var(--text-main); font-weight: 700; }
    .separator { font-size: 16px !important; opacity: 0.6; }

    /* Header */
    .checkout-header { margin-bottom: 40px; }
    .page-title { font-size: 2.5rem; font-weight: 800; letter-spacing: -1px; margin-bottom: 8px; text-shadow: var(--glow-cyan); }
    .secure-badge { display: flex; align-items: center; gap: 8px; color: #4ade80; font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; text-shadow: 0 0 5px rgba(74,222,128,0.4); }

    /* LayoutGrid */
    .checkout-grid { display: grid; grid-template-columns: 1fr 400px; gap: 48px; align-items: start; }
    @media (max-width: 900px) { .checkout-grid { grid-template-columns: 1fr; } }

    /* Forms */
    .form-group-section { margin-bottom: 48px; }
    .section-title { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
    .step-num { background: var(--neon-purple); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem; box-shadow: var(--glow-purple); }
    .section-title h2 { font-size: 1.25rem; font-weight: 800; }
    
    .input-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .col-full { grid-column: 1 / -1; }
    .input-grid label, .cc-details label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; }
    .input-grid input, .cc-details input { width: 100%; border: 1px solid var(--border-color); background: rgba(0,0,0,0.3); padding: 14px 16px; border-radius: 12px; outline: none; transition: all 0.2s; font-size: 1rem; color: var(--text-main); font-family: inherit; }
    .input-grid input:focus, .cc-details input:focus { border-color: var(--neon-cyan); box-shadow: inset 0 0 5px rgba(0,240,255,0.2), 0 0 10px rgba(0,240,255,0.1); }

    /* Payment */
    .payment-options { display: flex; flex-direction: column; gap: 12px; }
    .payment-method { display: flex; align-items: center; padding: 16px 20px; border: 1px solid var(--border-color); border-radius: 16px; cursor: pointer; transition: all 0.2s; background: var(--surface-dark); }
    .payment-method:hover { border-color: var(--neon-cyan); box-shadow: 0 4px 15px rgba(0,240,255,0.1); }
    .payment-method.selected { border-color: var(--neon-pink); background: rgba(255,0,60,0.05); box-shadow: 0 0 15px rgba(255,0,60,0.2); }
    .pm-info { margin-left: 16px; flex: 1; }
    .pm-row { display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: var(--text-main); }
    .icon-faded { color: var(--text-muted); }

    .cc-details { grid-template-columns: 1fr 1fr; gap: 16px; padding: 20px; background: rgba(0,0,0,0.2); border: 1px solid var(--border-color); border-radius: 16px; margin: 4px 0 12px; }
    @media (min-width: 600px) { .cc-details { display: grid; } }
    
    /* Button */
    .btn-checkout { width: 100%; background: var(--neon-purple); color: white; border: none; padding: 18px; border-radius: 16px; font-size: 1.1rem; font-weight: 800; cursor: pointer; transition: all 0.2s; display: flex; justify-content: center; align-items: center; gap: 8px; box-shadow: var(--glow-purple); }
    .btn-checkout:hover:not(:disabled) { background: #b050f7; transform: translateY(-2px); box-shadow: 0 8px 25px rgba(168, 85, 247, 0.6); }
    .btn-checkout:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; background: var(--surface-dark); color: var(--text-muted); }

    /* Summary Sidebar */
    .summary-box { background: var(--surface-dark); border: 1px solid var(--border-color); border-radius: 24px; padding: 32px; position: sticky; top: 32px; box-shadow: 0 12px 36px rgba(0,0,0,0.5); }
    .summary-title { font-size: 1.25rem; font-weight: 800; margin-bottom: 24px; text-shadow: 0 0 5px rgba(255,255,255,0.1); }
    
    .items-list { display: flex; flex-direction: column; gap: 16px; margin-bottom: 32px; }
    .cart-item { display: flex; gap: 16px; align-items: center; }
    .item-img { width: 64px; height: 64px; background: rgba(0,0,0,0.3); border-radius: 12px; display: flex; justify-content: center; align-items: center; overflow: hidden; flex-shrink: 0; }
    .item-img img { width: 100%; height: 100%; object-fit: contain; }
    .item-info { flex: 1; }
    .item-info h3 { font-size: 0.9rem; font-weight: 700; margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .item-info p { font-size: 0.8rem; color: var(--text-muted); }
    .item-price { font-weight: 800; font-size: 0.95rem; color: var(--neon-cyan); }

    .totals-block { border-top: 1px solid var(--border-color); padding-top: 24px; display: flex; flex-direction: column; gap: 12px; }
    .total-row { display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--text-muted); }
    .text-free { color: #4ade80; font-weight: 700; text-shadow: 0 0 5px rgba(74,222,128,0.4); }
    .final-total { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 16px; border-top: 1px solid var(--border-color); font-size: 1.15rem; font-weight: 800; color: var(--text-main); }
    .highlight-total { font-size: 1.6rem; color: var(--neon-cyan); font-weight: 900; text-shadow: var(--glow-cyan); }

    .guarantee-box { margin-top: 32px; background: rgba(0,240,255,0.05); border: 1px solid rgba(0,240,255,0.2); border-radius: 16px; padding: 16px; display: flex; gap: 12px; align-items: flex-start; }
    .verified-icon { color: var(--neon-cyan); text-shadow: var(--glow-cyan); }
    .gt-title { font-size: 0.85rem; font-weight: 800; margin-bottom: 2px; color: var(--neon-cyan); }
    .gt-sub { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
  `]
})
export class CheckoutComponent implements OnInit {
  shippingForm: FormGroup;
  paymentForm: FormGroup;
  cartItems: CartItem[] = [];
  subtotal = 0;
  shipping = 0;
  tax = 0;
  total = 0;
  placing = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.shippingForm = this.fb.group({
      fullName: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      postalCode: ['', Validators.required],
      country: ['United States', Validators.required]
    });
    this.paymentForm = this.fb.group({
      method: ['Card', Validators.required]
    });
  }

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }

    this.cartItems = this.cartService.getItems();
    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
      return;
    }

    this.calculateTotals();
    this.autofillUserData();
  }

  autofillUserData() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.shippingForm.patchValue({
        fullName: user.name,
        address: user.address?.street || '',
        city: user.address?.city || '',
        postalCode: user.address?.pincode || user.address?.zip || '',
        country: user.address?.country || 'United States'
      });
    }
  }

  calculateTotals() {
    this.subtotal = this.cartService.getTotal();
    // Example rules: free shipping over $500
    this.shipping = this.subtotal >= 500 ? 0 : 25;
    this.tax = this.subtotal * 0.08; // 8% tax example
    this.total = this.subtotal + this.shipping + this.tax;
  }

  placeOrder() {
    if (this.shippingForm.invalid || this.paymentForm.invalid) {
      this.shippingForm.markAllAsTouched();
      return;
    }

    this.placing = true;

    // Format shipping address based on form
    const formVals = this.shippingForm.value;
    const shippingAddress = {
      address: formVals.address,
      city: formVals.city,
      postalCode: formVals.postalCode,
      country: formVals.country
    };

    const orderData = {
      orderItems: this.cartItems.map(i => ({
        product: i.product._id,
        name: i.product.name,
        image: i.product.images[0] || '',
        price: i.product.price,
        qty: i.qty
      })),
      shippingAddress: shippingAddress,
      paymentMethod: this.paymentForm.get('method')?.value,
      itemsPrice: this.subtotal,
      shippingPrice: this.shipping,
      taxPrice: this.tax,
      totalPrice: this.total
    };

    this.orderService.createOrder(orderData).subscribe({
      next: (order) => {
        this.cartService.clearCart();
        this.snackBar.open('🎉 Order placed successfully!', 'Close', { duration: 4000, panelClass: 'success-snack' });
        this.router.navigate(['/order-confirmation'], { queryParams: { orderId: order._id } });
      },
      error: (err) => {
        this.placing = false;
        this.snackBar.open(err.error?.message || 'Order failed. Please try again.', 'Close', { duration: 4000 });
      }
    });
  }

  onImgError(e: any) {
    e.target.src = 'https://via.placeholder.com/80x80/f1f5f9/94a3b8?text=Image';
  }
}

