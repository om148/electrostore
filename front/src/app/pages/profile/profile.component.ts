import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, interval } from 'rxjs';
import { takeUntil, startWith, switchMap, filter } from 'rxjs/operators';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';
import { User, Order, Product } from '../../models/models';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, RouterLink, FormsModule],
  templateUrl: './profile.component.html',
  styles: [
    `
      :host {
        display: block;
        background: var(--bg-dark);
        min-height: 100vh;
        font-family: Roboto, Arial, sans-serif;
      }
      .profile-layout {
        display: flex;
        flex-direction: column;
        max-width: 1200px;
        margin: 0 auto;
        width: 100%;
        padding: 18px 10px;
        gap: 16px;
        color: var(--text-main);
      }
      @media (min-width: 1024px) {
        .profile-layout {
          flex-direction: row;
        }
      }

      /* General elements */
      .fk-card {
        background: var(--surface-dark);
        border-radius: 12px;
        border: 1px solid var(--border-color);
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        overflow: hidden;
      }
      .text-blue {
        color: var(--neon-cyan) !important;
        text-shadow: var(--glow-cyan);
      }
      .text-green {
        color: #4ade80;
        text-shadow: 0 0 5px rgba(74,222,128,0.4);
      }
      .text-orange { color: #f59e0b; text-shadow: 0 0 5px rgba(245,158,11,0.4); }
      .text-red { color: #ef4444; text-shadow: 0 0 5px rgba(239,68,68,0.4); }
      .text-purple { color: var(--neon-purple); text-shadow: var(--glow-purple); }

      .bg-green { background: #4ade80; }
      .bg-orange { background: #f59e0b; }
      .bg-red { background: #ef4444; }
      .bg-purple { background: var(--neon-purple); }
      .bg-cyan { background: var(--neon-cyan); }
      .text-gray {
        color: var(--text-muted);
      }
      .mt-2 {
        margin-top: 8px;
      }
      .mt-3 {
        margin-top: 16px;
      }
      .mt-4 {
        margin-top: 24px;
      }
      .mb-3 {
        margin-bottom: 16px;
      }
      .p-4 {
        padding: 24px;
      }
      .flex {
        display: flex;
      }
      .items-center {
        align-items: center;
      }
      .gap-1 {
        gap: 4px;
      }
      .gap-3 {
        gap: 12px;
      }

      /* Buttons */
      .fk-btn-primary {
        background: var(--neon-cyan);
        color: #000;
        font-weight: 800;
        font-size: 16px;
        padding: 16px 32px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        box-shadow: var(--glow-cyan);
        transition: all 0.2s;
      }
      .fk-btn-primary:hover:not(:disabled) {
        background: var(--neon-cyan);
        color: #000;
        box-shadow: 0 0 20px rgba(0,240,255,0.8);
      }
      .fk-btn-primary:disabled {
        background: var(--surface-light);
        color: var(--text-muted);
        box-shadow: none;
        cursor: not-allowed;
      }

      .fk-btn-secondary {
        background: transparent;
        color: var(--neon-cyan);
        font-weight: 700;
        font-size: 16px;
        padding: 16px 32px;
        border: 1px solid var(--neon-cyan);
        border-radius: 8px;
        cursor: pointer;
        text-transform: uppercase;
        transition: all 0.2s;
      }
      .fk-btn-secondary:hover {
        background: rgba(0,240,255,0.1);
        box-shadow: var(--glow-cyan);
      }

      .btn-text-blue {
        color: var(--neon-cyan);
        font-weight: 700;
        font-size: 14px;
        background: none;
        border: none;
        cursor: pointer;
        text-transform: uppercase;
        transition: color 0.2s;
      }
      .btn-text-blue:hover {
        color: var(--neon-pink);
        text-shadow: var(--glow-pink);
      }
      /* Side Bar */
      .sidebar {
        width: 100%;
      }
      @media (min-width: 1024px) {
        .sidebar {
          width: 290px;
          flex-shrink: 0;
        }
      }

      .user-sidebar-header {
        background: var(--surface-dark);
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 16px;
        border: 1px solid var(--border-color);
        border-radius: 12px;
        margin-bottom: 16px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      }
      .user-sidebar-header .avatar img {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        box-shadow: var(--glow-purple);
        border: 2px solid var(--neon-purple);
      }
      .user-sidebar-header .greeting {
        font-size: 12px;
        color: var(--text-muted);
        display: block;
        margin-bottom: 2px;
      }
      .user-sidebar-header .user-name {
        font-size: 16px;
        font-weight: 800;
        color: var(--text-main);
        margin: 0;
        text-transform: capitalize;
      }

      .sidebar-nav-card {
        background: var(--surface-dark);
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 16px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      }
      .material-symbols-outlined { text-transform: none !important; }

      .nav-icon_blue {
        color: var(--text-muted);
        font-size: 20px;
        margin-right: 18px;
        display: flex;
        align-items: center;
        transition: color 0.2s, text-shadow 0.2s;
      }
      
      /* Button styles */
      .nav-item {
        display: flex;
        align-items: center;
        padding: 14px 20px;
        color: var(--text-main);
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        text-decoration: none;
        background: rgba(0,0,0,0.2);
        border: 1px solid transparent;
        border-radius: 8px;
      }
      .nav-item .nav-text { flex: 1; display: flex; align-items: center;}
      .nav-item.active {
        background: rgba(0,240,255,0.1);
        color: var(--neon-cyan);
        border-color: var(--neon-cyan);
        box-shadow: inset 0 0 10px rgba(0,240,255,0.2);
      }
      .nav-item.active .nav-icon_blue, .nav-item.active .nav-text {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .nav-item:hover:not(.active) {
        background: rgba(255,255,255,0.05);
        border-color: rgba(255,255,255,0.1);
        transform: translateX(4px);
      }
      .nav-item:hover:not(.active) .nav-icon_blue, .nav-item:hover:not(.active) .nav-text {
        color: white;
      }

      .nav-delimiter {
        display: none;
      }
      a.nav-logout .nav-icon_blue { color: var(--neon-pink); }
      a.nav-logout .nav-text { color: var(--neon-pink); }
      a.nav-logout:hover .nav-text, a.nav-logout:hover .nav-icon_blue { color: #ff003c !important; text-shadow: var(--glow-pink); }
      a.nav-logout:hover { border-color: var(--neon-pink) !important; background: rgba(255,0,60,0.1); box-shadow: inset 0 0 10px rgba(255,0,60,0.2); transform: translateX(4px); }

      /* Main Content */
      .main-content {
        flex: 1;
        min-width: 0;
      }
      .tab-content {
        animation: fadeIn 0.3s ease;
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      /* Form Styles */
      .fk-form-row {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;
        flex-wrap: wrap;
      }
      .fk-form-group {
        position: relative;
        width: 270px;
      }
      .fk-input {
        width: 100%;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        padding: 14px 16px 10px;
        font-size: 14px;
        color: var(--text-main);
        background: rgba(0,0,0,0.3);
        outline: none;
        transition: all 0.2s;
      }
      .fk-input:focus {
        border-color: var(--neon-cyan);
        box-shadow: inset 0 0 5px rgba(0,240,255,0.2), 0 0 10px rgba(0,240,255,0.1);
      }
      .fk-label {
        position: absolute;
        left: 16px;
        top: 12px;
        color: var(--text-muted);
        font-size: 14px;
        transition: all 0.2s ease;
        pointer-events: none;
        background: var(--surface-dark);
        padding: 0 4px;
      }
      .fk-input:focus ~ .fk-label,
      .fk-input:not(:placeholder-shown) ~ .fk-label {
        top: -10px;
        left: 12px;
        font-size: 12px;
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .fk-input:not(:placeholder-shown):not(:focus) ~ .fk-label {
        color: var(--text-muted);
        text-shadow: none;
      }

      /* Profile Sections */
      .profile-section {
        padding-bottom: 24px;
      }
      .section-header {
        padding: 24px 32px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .section-header h3 {
        font-size: 18px;
        font-weight: 700;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .section-body {
        padding: 0 32px;
      }

      .fk-info-row {
        display: flex;
        gap: 40px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }
      .fk-info-group {
        display: flex;
        flex-direction: column;
        width: 250px;
      }
      .fk-info-group .info-label {
        font-size: 12px;
        color: var(--text-muted);
        font-weight: 600;
        margin-bottom: 4px;
      }
      .fk-info-group .info-value {
        font-size: 14px;
        color: var(--text-main);
        font-weight: 500;
      }

      /* Address Tab */
      .fk-btn-add-address {
        border: 1px solid var(--border-color);
        border-radius: 8px;
        background: rgba(0,0,0,0.2);
        color: var(--neon-cyan);
        font-weight: 600;
        font-size: 14px;
        padding: 16px;
        width: 100%;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .fk-btn-add-address:hover {
        background: rgba(0,240,255,0.05);
        border-color: var(--neon-cyan);
        box-shadow: 0 0 15px rgba(0,240,255,0.1);
      }
      .address-form-container {
        background: rgba(0,0,0,0.2);
        border-top: 1px solid var(--border-color);
      }
      .form-title {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        margin: 0;
        color: var(--neon-cyan);
      }

      .fk-address-box {
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 16px 24px;
        position: relative;
        background: rgba(0,0,0,0.2);
        transition: all 0.2s;
      }
      .fk-address-box:hover {
        border-color: rgba(255,255,255,0.2);
      }
      .address-actions {
        position: absolute;
        right: 16px;
        top: 16px;
      }
      .address-tag {
        background: rgba(255,255,255,0.1);
        color: var(--text-muted);
        font-size: 10px;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 4px;
        margin-bottom: 12px;
        display: inline-block;
      }
      .address-name-phone {
        font-size: 14px;
        margin: 0 0 12px 0;
        display: flex;
        gap: 16px;
      }
      .a-name {
        font-weight: 700;
        color: var(--text-main);
      }
      .a-phone {
        font-weight: 700;
        color: var(--text-main);
      }
      .address-full {
        font-size: 14px;
        color: var(--text-muted);
        margin: 0;
        line-height: 1.5;
      }

      /* Orders Tab */
      .empty-state {
        padding: 40px;
        text-align: center;
      }
      .empty-state h3 {
        font-size: 18px;
        font-weight: 600;
        color: var(--text-muted);
      }

      .fk-order-card {
        margin-bottom: 16px;
        border: 1px solid var(--border-color);
        border-radius: 12px;
        background: rgba(0,0,0,0.2);
        transition: all 0.2s;
      }
      .fk-order-card:hover {
        border-color: rgba(255,255,255,0.2);
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      }
      .fk-order-item {
        display: flex;
        padding: 20px;
        align-items: center;
        border-bottom: 1px solid var(--border-color);
        gap: 16px;
      }
      .fk-order-item:last-child {
        border-bottom: none;
      }
      .fk-o-img {
        width: 75px;
        height: 75px;
        padding: 4px;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        background: rgba(255,255,255,0.05);
        border-radius: 8px;
      }
      .fk-o-img img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      .fk-o-details {
        flex: 2;
        padding-left: 16px;
      }
      .fk-o-name {
        font-size: 14px;
        color: var(--text-main);
        font-weight: 600;
        text-decoration: none;
        display: block;
        margin-bottom: 6px;
      }
      .fk-o-name:hover {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .fk-o-qty {
        font-size: 12px;
        color: var(--text-muted);
      }
      .fk-o-price {
        flex: 1;
        font-size: 14px;
        font-weight: 800;
        color: var(--text-main);
      }
      .fk-o-status {
        flex: 2;
        font-size: 14px;
        color: var(--text-main);
        font-weight: 600;
      }
      .o-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        display: inline-block;
        margin-right: 8px;
        background: var(--text-muted);
        box-shadow: 0 0 5px rgba(255,255,255,0.2);
      }
      .o-dot.o-pending { background: #f59e0b; box-shadow: 0 0 10px rgba(245,158,11,0.5); }
      .o-dot.o-processing { background: var(--neon-purple); box-shadow: var(--glow-purple); }
      .o-dot.o-shipped { background: var(--neon-cyan); box-shadow: var(--glow-cyan); }
      .o-dot.o-delivered { background: #4ade80; box-shadow: 0 0 10px rgba(74,222,128,0.5); }
      .o-dot.o-cancelled { background: #ef4444; box-shadow: 0 0 10px rgba(239,68,68,0.5); }
      .o-subtext {
        font-size: 12px;
        color: var(--text-muted);
        margin: 4px 0 0 18px;
      }
      .download-btn:hover {
        background: rgba(0, 240, 255, 0.1) !important;
        box-shadow: var(--glow-cyan);
        transform: translateY(-1px);
      }
      .download-btn:active {
        transform: translateY(0);
      }
      .flex-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      /* Status Tracker Stepper */
      .status-tracker {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 20px;
        padding: 0 10px;
        position: relative;
      }
      .tracker-line {
        position: absolute;
        top: 10px;
        left: 20px;
        right: 20px;
        height: 2px;
        background: rgba(255, 255, 255, 0.1);
        z-index: 0;
      }
      .tracker-line-progress {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        background: var(--neon-cyan);
        box-shadow: var(--glow-cyan);
        transition: width 0.5s ease;
      }
      .tracker-step {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        z-index: 1;
        position: relative;
        flex: 1;
      }
      .step-dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--surface-light);
        border: 4px solid var(--surface-dark);
        transition: all 0.3s ease;
      }
      .tracker-step.active .step-dot {
        background: var(--neon-cyan);
        box-shadow: var(--glow-cyan);
        transform: scale(1.2);
      }
      .tracker-step.completed .step-dot {
        background: var(--neon-cyan);
      }
      .step-label {
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        text-align: center;
      }
      .tracker-step.active .step-label {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .tracker-step.completed .step-label {
        color: var(--text-main);
      }

      /* Wishlist Tab */
      .fk-wishlist-grid {
        border-top: 1px solid var(--border-color);
      }
      .fk-wishlist-item {
        padding: 24px;
        display: flex;
        gap: 24px;
        position: relative;
        border-bottom: 1px solid var(--border-color);
        border-radius: 0;
        box-shadow: none;
        transition: all 0.2s;
        background: transparent;
      }
      .fk-wishlist-item:hover {
        background: rgba(255,255,255,0.02);
        z-index: 10;
      }
      .w-img-wrap {
        width: 120px;
        height: 120px;
        display: flex;
        justify-content: center;
        align-items: center;
        background: rgba(255,255,255,0.05);
        border-radius: 8px;
      }
      .w-img-wrap img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      .w-details {
        flex: 1;
      }
      .w-name {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-main);
        text-decoration: none;
      }
      .w-name:hover {
        color: var(--neon-cyan);
        text-shadow: var(--glow-cyan);
      }
      .w-price {
        font-size: 24px;
        font-weight: 800;
        color: var(--text-main);
      }
      .w-delete-btn {
        position: absolute;
        right: 24px;
        top: 24px;
        color: var(--text-muted);
        background: none;
        border: none;
        cursor: pointer;
        transition: color 0.2s;
      }
      .w-delete-btn:hover {
        color: var(--neon-pink);
        text-shadow: var(--glow-pink);
      }

      /* Loading */
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      .icon-spin {
        font-size: 32px;
        color: var(--neon-cyan);
        animation: spin 1s linear infinite;
        text-shadow: var(--glow-cyan);
      }
      @keyframes spin {
        100% {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class ProfileComponent implements OnInit, OnDestroy {
  @ViewChild('invoiceContent') invoiceContent!: ElementRef;
  private destroy$ = new Subject<void>();

  user: User | null = null;
  activeTab = 'info';
  orders: Order[] = [];
  loadingOrders = false;
  wishlist: Product[] = [];
  loadingWishlist = false;

  currentExportingOrder: Order | null = null;
  isExporting = false;

  isEditingProfile = false;
  savingProfile = false;
  profileData = {
    name: '',
    phone: '',
    address: { street: '', city: '', state: '', zip: '', pincode: '', country: '' },
  };

  isChangingPassword = false;
  savingPassword = false;
  passwordData = { oldPassword: '', newPassword: '', confirmPassword: '' };

  constructor(
    private authService: AuthService,
    private orderService: OrderService,
    private wishlistService: WishlistService,
    private cartService: CartService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    // Fetch latest profile from backend to ensure address/phone are synced
    this.authService.getProfile().subscribe({
      next: (user: User) => {
        // Keep the token since getProfile() doesn't return it
        const currentToken = this.user?.token || '';
        this.user = { ...user, token: currentToken };
        localStorage.setItem('electrostore_user', JSON.stringify(this.user));
      },
      error: () => console.error('Failed to load latest profile'),
    });

    this.loadOrders();
    this.setupOrderPolling();
    this.loadWishlist();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupOrderPolling() {
    // Refresh orders every 60 seconds, but only when on the orders tab
    interval(60000)
      .pipe(
        takeUntil(this.destroy$),
        filter(() => this.activeTab === 'orders'),
        switchMap(() => this.orderService.getMyOrders())
      )
      .subscribe({
        next: (res: any) => {
          this.orders = res || [];
          this.orders.sort(
            (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime(),
          );
        },
        error: () => console.error('Failed to poll orders'),
      });
  }


  loadOrders() {
    this.loadingOrders = true;
    this.orderService.getMyOrders().subscribe({
      next: (res: any) => {
        this.orders = res || [];
        // sort by date desc
        this.orders.sort(
          (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime(),
        );
        this.loadingOrders = false;
      },
      error: () => {
        this.loadingOrders = false;
      },
    });
  }

  loadWishlist() {
    this.loadingWishlist = true;
    this.wishlistService.getWishlist().subscribe({
      next: (res) => {
        this.wishlist = res || [];
        this.loadingWishlist = false;
      },
      error: () => {
        this.loadingWishlist = false;
      },
    });
  }

  removeFromWishlist(id: string) {
    this.wishlistService.removeFromWishlist(id).subscribe({
      next: (res) => {
        this.wishlist = res;
        this.snackBar.open('Removed from wishlist', '✓', {
          duration: 2000,
          panelClass: 'success-snack',
        });
      },
    });
  }

  addToCart(p: Product) {
    this.cartService.addToCart(p);
    this.snackBar.open(`${p.name} added to cart`, '✓', {
      duration: 2000,
      panelClass: 'success-snack',
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
    this.snackBar.open('Logged out successfully', '✓', { duration: 2000 });
  }

  onImgError(e: any) {
    e.target.src = 'https://via.placeholder.com/64x64/f5f5f7/aeaeb2?text=Item';
  }

  // Edit Profile Methods
  toggleEditProfile() {
    this.isEditingProfile = !this.isEditingProfile;
    if (this.isEditingProfile && this.user) {
      this.profileData = {
        name: this.user.name,
        phone: this.user.phone || '',
        address: {
          street: this.user.address?.street || '',
          city: this.user.address?.city || '',
          state: this.user.address?.state || '',
          zip: this.user.address?.zip || '',
          pincode: this.user.address?.pincode || '',
          country: this.user.address?.country || '',
        },
      };
    }
  }

  saveProfile() {
    if (!this.profileData.name) {
      this.snackBar.open('Name is required', 'Close', { duration: 3000 });
      return;
    }
    this.savingProfile = true;
    this.authService.updateProfile(this.profileData).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.isEditingProfile = false;
        this.savingProfile = false;
        this.snackBar.open('Profile updated successfully', '✓', {
          duration: 2500,
          panelClass: 'success-snack',
        });
      },
      error: (err) => {
        this.savingProfile = false;
        this.snackBar.open(err.error?.message || 'Failed to update profile', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  // Change Password Methods
  toggleChangePassword() {
    this.isChangingPassword = !this.isChangingPassword;
    if (this.isChangingPassword) {
      this.passwordData = { oldPassword: '', newPassword: '', confirmPassword: '' };
    }
  }

  changePassword() {
    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      this.snackBar.open('Passwords do not match', 'Close', { duration: 3000 });
      return;
    }

    this.savingPassword = true;
    this.authService.updatePassword(this.passwordData).subscribe({
      next: () => {
        this.savingPassword = false;
        this.isChangingPassword = false;
        this.snackBar.open('Password updated successfully', '✓', {
          duration: 2500,
          panelClass: 'success-snack',
        });
      },
      error: (err) => {
        this.savingPassword = false;
        this.snackBar.open(err.error?.message || 'Failed to update password', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  cancellingOrderId: string | null = null;

  canCancelOrder(status: string): boolean {
    return ['Pending', 'Processing'].includes(status);
  }

  cancelOrder(order: any) {
    if (!confirm(`Are you sure you want to cancel this order?`)) return;
    this.cancellingOrderId = order._id;
    this.orderService.cancelOrder(order._id).subscribe({
      next: (res: any) => {
        // Update the order in the local list
        const idx = this.orders.findIndex(o => o._id === order._id);
        if (idx !== -1) {
          this.orders[idx] = res.order || { ...this.orders[idx], status: 'Cancelled' };
        }
        this.cancellingOrderId = null;
        this.snackBar.open('Order cancelled successfully', '✓', {
          duration: 3000,
          panelClass: 'success-snack',
        });
      },
      error: (err: any) => {
        this.cancellingOrderId = null;
        this.snackBar.open(err.error?.message || 'Failed to cancel order', 'Close', {
          duration: 4000,
        });
      },
    });
  }

  downloadInvoice(order: Order) {
    if (this.isExporting) return;

    this.currentExportingOrder = order;
    this.isExporting = true;
    this.snackBar.open('Generating invoice...', 'Please wait', { duration: 2000 });

    // Wait for Angular to render the hidden template with order data
    setTimeout(async () => {
      try {
        const element = this.invoiceContent.nativeElement;
        const canvas = await html2canvas(element, {
          scale: 2, // Higher quality
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        pdf.save(`Invoice_${order._id.slice(0, 8)}.pdf`);

        this.snackBar.open('Invoice downloaded successfully!', '✓', {
          duration: 3000,
          panelClass: 'success-snack',
        });
      } catch (err) {
        console.error('Invoice generation failed', err);
        this.snackBar.open('Failed to generate invoice', 'Close', { duration: 3000 });
      } finally {
        this.isExporting = false;
        this.currentExportingOrder = null;
      }
    }, 500);
  }

  // Order Status Helpers
  getStatusText(status: string): string {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending': return 'Order Placed';
      case 'processing': return 'Processing';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status || 'Pending';
    }
  }

  getStatusSubtext(status: string): string {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending': return 'We have received your order';
      case 'processing': return 'Your items are being packed';
      case 'shipped': return 'Your order is out for delivery';
      case 'delivered': return 'Item successfully delivered';
      case 'cancelled': return 'This order was cancelled';
      default: return 'Status updated';
    }
  }

  getStatusClass(status: string): string {
    return 'o-' + (status || 'pending').toLowerCase();
  }

  getStatusStep(status: string): number {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  }

  isCancelled(status: string): boolean {
    return (status || '').toLowerCase() === 'cancelled';
  }

  isStatus(status: string, target: string): boolean {
    return (status || '').toLowerCase() === target.toLowerCase();
  }
}
