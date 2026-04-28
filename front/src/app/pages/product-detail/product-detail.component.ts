import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { WishlistService } from '../../services/wishlist.service';
import { RecentlyViewedService } from '../../services/recently-viewed.service';
import { OrderService } from '../../services/order.service';
import { Product } from '../../models/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatButtonModule, MatIconModule, MatTabsModule, MatSnackBarModule],
  template: `
    <div class="detail-page" *ngIf="product && !loading">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <a routerLink="/">Home</a> / <a routerLink="/products">Products</a> / <span>{{product.name}}</span>
        <span style="color: purple; margin-left: 20px; font-weight: bold;">[DEBUG v2: {{product.warranty}}]</span>
      </div>

      <div class="detail-container">
        <!-- IMAGE GALLERY -->
        <div class="gallery">
          <div class="main-img-wrap" (mousemove)="onMouseMove($event)" (mouseleave)="onMouseLeave()">
            <img *ngIf="product.images && product.images.length" [src]="product.images[selectedImg]" [alt]="product.name" class="main-img" 
                 [style.transform]="imgTransform" [style.transform-origin]="imgTransformOrigin" 
                 (error)="onImgError($event)" />
            <div class="product-badge-lg" *ngIf="product.badge">{{product.badge}}</div>
          </div>
          <div class="thumbnails" *ngIf="product.images && product.images.length > 1">
            <img *ngFor="let img of product.images; let i = index" [src]="img" (click)="selectedImg = i"
              [class.active]="selectedImg === i" class="thumb" (error)="onImgError($event)" />
          </div>
        </div>

        <!-- PRODUCT INFO -->
        <div class="product-info">
          <div class="brand-tag">{{product.brand}}</div>
          <h1 class="product-title">{{product.name}}</h1>

          <div class="rating-row">
            <div class="stars">
              <mat-icon *ngFor="let s of getStarArray(product.rating || 0)" class="star filled">star</mat-icon>
              <mat-icon *ngFor="let s of getEmptyStarArray(product.rating || 0)" class="star">star_border</mat-icon>
            </div>
            <span class="rating-num">{{(product.rating || 0) | number:'1.1-1'}}</span>
            <span class="review-count">({{(product.numReviews || 0)}} reviews)</span>
          </div>

          <div class="price-row">
            <span class="price-main">₹{{product.price | number:'1.0-0'}}</span>
            <span class="price-orig" *ngIf="product.originalPrice > product.price">₹{{product.originalPrice | number:'1.0-0'}}</span>
            <span class="discount-badge" *ngIf="product.originalPrice > product.price">Save {{getDiscount()}}%</span>
          </div>

          <p class="description">{{product.description}}</p>

          <div class="stock-status" [class.in-stock]="product.stock > 0" [class.out-stock]="product.stock === 0">
            <mat-icon>{{product.stock > 0 ? 'check_circle' : 'cancel'}}</mat-icon>
            {{product.stock > 0 ? product.stock + ' In Stock' : 'Out of Stock'}}
          </div>

          <div class="qty-row">
            <label>Quantity:</label>
            <div class="qty-control">
              <button mat-icon-button (click)="decreaseQty()" [disabled]="qty <= 1">
                <mat-icon>remove</mat-icon>
              </button>
              <span class="qty-num">{{qty}}</span>
              <button mat-icon-button (click)="increaseQty()" [disabled]="!product || qty >= product.stock">
                <mat-icon>add</mat-icon>
              </button>
            </div>
          </div>

          <div class="action-btns">
            <button mat-raised-button class="add-cart-btn" (click)="addToCart()" [disabled]="product.stock === 0">
              <mat-icon>add_shopping_cart</mat-icon> Add to Cart
            </button>
            <button mat-raised-button class="buy-now-btn" (click)="buyNow()" [disabled]="product.stock === 0">
              <mat-icon>flash_on</mat-icon> Buy Now
            </button>
            <button mat-icon-button class="wishlist-action-btn" (click)="toggleWishlist()" [class.in-wl]="inWishlist">
              <mat-icon>{{inWishlist ? 'favorite' : 'favorite_border'}}</mat-icon>
            </button>
          </div>

          <!-- FEATURES -->
          <div class="features">
            <div class="feature" [class.feature-free]="product['deliveryType'] !== 'Paid Delivery'">
              <mat-icon>local_shipping</mat-icon>
              {{product['deliveryType'] || 'Free Delivery'}}
            </div>
            <div class="feature"><mat-icon>replay</mat-icon> 30-Day Returns</div>
            <div class="feature warranty-badge" [class.no-warranty]="product['warranty'] === 'No Warranty' || !product['warranty']">
              <mat-icon>verified_user</mat-icon>
              {{product['warranty'] || 'No Warranty'}}
            </div>
          </div>
        </div>
      </div>

      <!-- TABS: Specs & Reviews -->
      <div class="tabs-container">
        <mat-tab-group class="detail-tabs">
          <mat-tab label="Specifications">
            <div class="specs-grid" *ngIf="product.specs">
              <div class="spec-item" *ngFor="let spec of getSpecEntries()">
                <span class="spec-key">{{spec.key}}</span>
                <span class="spec-val">{{spec.value}}</span>
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Reviews ({{product.numReviews}})">
            <div class="reviews-section">
              <div class="review-form" *ngIf="isLoggedIn">
                <h3>Write a Review</h3>
                <div class="star-rating-input">
                  <mat-icon *ngFor="let s of [1,2,3,4,5]" class="star-input" [class.filled]="s <= reviewRating" (click)="reviewRating = s">
                    {{s <= reviewRating ? 'star' : 'star_border'}}
                  </mat-icon>
                </div>
                <textarea [(ngModel)]="reviewComment" placeholder="Share your thoughts..." class="review-textarea" rows="3"></textarea>
                <button mat-raised-button class="submit-review-btn" (click)="submitReview()" [disabled]="!reviewRating || !reviewComment">Submit Review</button>
              </div>
              <div class="reviews-list">
                <ng-container *ngIf="product.reviews && product.reviews.length">
                  <div class="review-item" *ngFor="let r of product.reviews">
                    <div class="reviewer">
                      <div class="avatar">{{r.name[0]}}</div>
                      <div>
                        <div class="reviewer-name">
                          {{r.name}}
                          <span class="verified-badge" *ngIf="isVerifiedReview(r)">
                            <mat-icon>verified</mat-icon> Verified Buyer
                          </span>
                        </div>
                        <div class="review-stars"><mat-icon *ngFor="let s of getStarArray(r.rating)" class="star-sm filled">star</mat-icon></div>
                      </div>
                    </div>
                    <p class="review-comment">{{r.comment}}</p>
                  </div>
                </ng-container>
                <div class="no-reviews" *ngIf="!product.reviews || !product.reviews.length">
                  <mat-icon>rate_review</mat-icon><p>No reviews yet. Be the first!</p>
                </div>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>

      <!-- EXTENDED PRODUCT DETAILS -->
      <div class="product-details-extended" *ngIf="product">
        <h2 class="extended-heading">Product Details</h2>
        <div class="extended-content">
          <div class="desc-block">
            <h3>Overview</h3>
            <p>{{product.description}}</p>
            <p>Elevate your experience with the {{product.brand}} {{product.name}}. Designed for excellence, it seamlessly blends innovative features with premium quality to meet your everyday needs.</p>
          </div>
          <div class="specs-block" *ngIf="product.specs && getSpecEntries().length">
            <h3>Technical Specifications</h3>
            <table class="specs-table">
              <tbody>
                <tr *ngFor="let spec of getSpecEntries()">
                  <td class="st-key">{{spec.key}}</td>
                  <td class="st-val">{{spec.value}}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- RELATED PRODUCTS -->
      <div class="related-section" *ngIf="relatedProducts.length > 0">
        <h2 class="section-title">Related Products</h2>
        <div class="related-grid">
          <div class="rel-card" *ngFor="let rel of relatedProducts" [routerLink]="['/products', rel._id]">
            <div class="rel-img-wrap">
              <img [src]="rel.images[0]" [alt]="rel.name" (error)="onImgError($event)" />
            </div>
            <div class="rel-info">
              <div class="rel-brand">{{rel.brand}}</div>
              <h3 class="rel-name">{{rel.name}}</h3>
              <div class="rel-price">₹{{rel.price | number:'1.0-0'}}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="loading-state" *ngIf="loading">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .detail-page { background: var(--bg-dark); min-height: calc(100vh - 70px); padding: 32px 40px; max-width: 1400px; margin: 0 auto; }
    .breadcrumb { color: var(--text-muted); font-size: 0.85rem; margin-bottom: 32px; }
    .breadcrumb a { color: var(--neon-cyan); text-decoration: none; transition: color 0.2s; }
    .breadcrumb a:hover { color: var(--neon-pink); text-shadow: var(--glow-pink); text-decoration: underline; }
    .detail-container { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; margin-bottom: 60px; }
    .gallery { display: flex; flex-direction: column; gap: 12px; }
    .main-img-wrap { position: relative; border-radius: 20px; overflow: hidden; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); height: 450px; cursor: crosshair; }
    .main-img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.1s ease-out; }
    .product-badge-lg { position: absolute; top: 16px; right: 16px; background: var(--neon-pink); color: white; padding: 6px 16px; border-radius: 20px; font-weight: 800; box-shadow: var(--glow-pink); }
    .thumbnails { display: flex; gap: 10px; }
    .thumb { width: 80px; height: 80px; object-fit: contain; border-radius: 10px; cursor: pointer; border: 2px solid transparent; transition: all 0.2s; background: rgba(0,0,0,0.3); }
    .thumb.active, .thumb:hover { border-color: var(--neon-cyan); box-shadow: 0 0 10px rgba(0,240,255,0.3); }
    .brand-tag { color: var(--neon-cyan); font-size: 0.8rem; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; }
    .product-title { font-size: 2rem; font-weight: 800; color: var(--text-main); margin-bottom: 16px; line-height: 1.2; text-shadow: 0 0 10px rgba(255,255,255,0.1); }
    .rating-row { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; }
    .stars { display: flex; }
    .star { color: rgba(255,255,255,0.2); font-size: 20px !important; }
    .star.filled { color: #f5a623; text-shadow: 0 0 8px rgba(245, 166, 35, 0.5); }
    .rating-num { color: var(--text-main); font-weight: 800; }
    .review-count { color: var(--text-muted); font-size: 0.9rem; }
    .price-row { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .price-main { font-size: 2.5rem; font-weight: 900; color: var(--text-main); }
    .price-orig { font-size: 1.1rem; color: var(--text-muted); text-decoration: line-through; }
    .discount-badge { background: rgba(0,240,255,0.1); color: var(--neon-cyan); border: 1px solid var(--neon-cyan); padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 700; box-shadow: var(--glow-cyan); }
    .description { color: var(--text-muted); line-height: 1.8; margin-bottom: 20px; }
    .stock-status { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; margin-bottom: 20px; font-weight: 700; }
    .in-stock { color: #4ade80; text-shadow: 0 0 8px rgba(74,222,128,0.4); }
    .out-stock { color: var(--neon-pink); text-shadow: var(--glow-pink); }
    .qty-row { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
    .qty-row label { color: var(--text-muted); }
    .qty-control { display: flex; align-items: center; gap: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); border-radius: 12px; padding: 4px; }
    .qty-num { font-size: 1.1rem; font-weight: 800; color: var(--text-main); min-width: 32px; text-align: center; }
    .action-btns { display: flex; gap: 12px; margin-bottom: 28px; flex-wrap: wrap; }
    .add-cart-btn { flex: 1; background: rgba(10,10,15,0.8) !important; color: var(--neon-cyan) !important; border: 1px solid var(--neon-cyan) !important; box-shadow: 0 0 10px rgba(0,240,255,0.1) !important; padding: 14px 24px !important; border-radius: 12px !important; font-size: 1rem !important; transition: all 0.2s!important; }
    .add-cart-btn:hover { background: var(--neon-cyan) !important; color: #0a0a0f !important; box-shadow: var(--glow-cyan) !important; }
    .add-cart-btn:disabled { opacity: 0.4; border-color: var(--border-color) !important; color: var(--text-muted) !important; box-shadow: none !important; }
    .buy-now-btn { flex: 1; background: var(--neon-purple) !important; color: white !important; box-shadow: var(--glow-purple) !important; padding: 14px 24px !important; border-radius: 12px !important; font-size: 1rem !important; transition: all 0.2s!important; }
    .buy-now-btn:hover { background: #b050f7 !important; box-shadow: 0 0 25px rgba(168, 85, 247, 0.8) !important; }
    .buy-now-btn:disabled { opacity: 0.4; background: var(--surface-dark) !important; box-shadow: none !important; }
    .wishlist-action-btn mat-icon { color: var(--text-muted); transition: all 0.2s; }
    .wishlist-action-btn:hover mat-icon { color: var(--neon-pink); text-shadow: var(--glow-pink); }
    .wishlist-action-btn.in-wl mat-icon { color: var(--neon-pink); text-shadow: var(--glow-pink); }
    .features { display: flex; gap: 20px; flex-wrap: wrap; }
    .feature { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 0.85rem; }
    .feature mat-icon { color: var(--neon-cyan); font-size: 18px !important; text-shadow: var(--glow-cyan); }
    .tabs-container { background: var(--surface-dark); border: 1px solid var(--border-color); border-radius: 20px; overflow: hidden; }
    .specs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; padding: 24px; }
    .spec-item { display: flex; justify-content: space-between; padding: 14px 12px; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .spec-item:nth-child(odd) { background: rgba(0,0,0,0.2); }
    .spec-key { color: var(--text-muted); font-size: 0.9rem; }
    .spec-val { color: var(--text-main); font-weight: 600; font-size: 0.9rem; }
    .reviews-section { padding: 28px; }
    .review-form { background: rgba(0,0,0,0.2); border: 1px solid var(--border-color); border-radius: 16px; padding: 24px; margin-bottom: 28px; }
    .review-form h3 { color: var(--text-main); margin-bottom: 16px; }
    .star-rating-input { display: flex; gap: 4px; margin-bottom: 16px; }
    .star-input { cursor: pointer; color: rgba(255,255,255,0.2); font-size: 28px !important; transition: all 0.2s; }
    .star-input.filled { color: #f5a623; text-shadow: 0 0 10px rgba(245, 166, 35, 0.5); }
    .star-input:hover { transform: scale(1.1); }
    .review-textarea { width: 100%; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); color: var(--text-main); border-radius: 10px; padding: 12px; font-size: 0.95rem; resize: none; outline: none; margin-bottom: 12px; box-sizing: border-box; transition: border-color 0.2s; }
    .review-textarea:focus { border-color: var(--neon-purple); box-shadow: inset 0 0 10px rgba(168, 85, 247, 0.2); }
    .submit-review-btn { background: var(--neon-purple) !important; color: white !important; border-radius: 8px !important; box-shadow: var(--glow-purple) !important; font-weight: 700!important; }
    .submit-review-btn:disabled { opacity: 0.4; box-shadow: none !important; }
    .review-item { border-bottom: 1px solid var(--border-color); padding: 20px 0; }
    .verified-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--neon-cyan); font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-left: 8px; }
    .verified-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .reviewer { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .avatar { width: 40px; height: 40px; background: rgba(168, 85, 247, 0.2); border: 1px solid var(--neon-purple); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--neon-purple); box-shadow: var(--glow-purple); }
    .reviewer-name { color: var(--text-main); font-weight: 700; }
    .review-stars { display: flex; }
    .star-sm { color: #f5a623; font-size: 14px !important; text-shadow: 0 0 5px rgba(245, 166, 35, 0.5); }
    .review-comment { color: var(--text-muted); line-height: 1.7; }
    .no-reviews { text-align: center; padding: 40px; color: var(--text-muted); }
    .no-reviews mat-icon { font-size: 48px !important; display: block; margin-bottom: 12px; color: rgba(255,255,255,0.1); }
    .loading-state { display: flex; justify-content: center; padding: 120px; background: var(--bg-dark); min-height: calc(100vh - 70px); }
    .spinner { width: 50px; height: 50px; border: 3px solid rgba(255,255,255,0.1); border-top-color: var(--neon-cyan); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .feature-free { border-color: rgba(16,185,129,0.4) !important; color: #10b981 !important; background: rgba(16,185,129,0.08) !important; }
    .feature-free mat-icon { color: #10b981; text-shadow: 0 0 8px rgba(16,185,129,0.5); }
    .no-warranty { opacity: 0.55; border-color: rgba(255,255,255,0.08) !important; }
    .warranty-badge { border-color: rgba(99,102,241,0.4) !important; background: rgba(99,102,241,0.08) !important; color: #818cf8 !important; }
    .warranty-badge mat-icon { color: #818cf8; text-shadow: 0 0 8px rgba(99,102,241,0.5); }

    .product-details-extended { margin-top: 60px; background: var(--surface-dark); border-radius: 24px; padding: 40px; border: 1px solid var(--border-color); box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
    .extended-heading { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin-bottom: 30px; border-bottom: 1px solid var(--border-color); padding-bottom: 16px; text-shadow: 0 0 10px rgba(255,255,255,0.1); }
    .extended-content { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; }
    .desc-block h3, .specs-block h3 { color: var(--neon-cyan); font-size: 1.2rem; margin-bottom: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; text-shadow: var(--glow-cyan); }
    .desc-block p { color: var(--text-muted); line-height: 1.8; margin-bottom: 16px; font-size: 1.05rem; }
    .specs-table { width: 100%; border-collapse: collapse; }
    .specs-table td { padding: 14px 16px; border-bottom: 1px solid var(--border-color); }
    .st-key { color: var(--text-muted); font-weight: 500; width: 40%; font-size: 0.95rem; }
    .st-val { color: var(--text-main); font-weight: 700; font-size: 0.95rem; }

    .related-section { margin-top: 60px; }
    .section-title { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin-bottom: 30px; text-shadow: 0 0 10px rgba(255,255,255,0.1); }
    .related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
    .rel-card { background: var(--surface-dark); border: 1px solid var(--border-color); border-radius: 20px; overflow: hidden; cursor: pointer; transition: all 0.3s; }
    .rel-card:hover { transform: translateY(-8px); border-color: var(--neon-cyan); box-shadow: 0 10px 30px rgba(0,240,255,0.1); }
    .rel-img-wrap { height: 180px; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .rel-img-wrap img { width: 100%; height: 100%; object-fit: contain; padding: 10px; transition: transform 0.3s; }
    .rel-card:hover .rel-img-wrap img { transform: scale(1.1); }
    .rel-info { padding: 16px; }
    .rel-brand { color: var(--neon-cyan); font-size: 0.7rem; font-weight: 800; text-transform: uppercase; margin-bottom: 4px; }
    .rel-name { color: var(--text-main); font-size: 0.95rem; font-weight: 600; margin-bottom: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .rel-price { color: var(--text-main); font-size: 1.1rem; font-weight: 800; }

    @media (max-width: 900px) { 
      .detail-container { grid-template-columns: 1fr; } 
      .specs-grid { grid-template-columns: 1fr; } 
      .extended-content { grid-template-columns: 1fr; gap: 40px; }
      .related-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 600px) {
      .related-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  selectedImg = 0;
  qty = 1;
  reviewRating = 0;
  reviewComment = '';
  isLoggedIn = false;
  isAdmin = false;
  isVerifiedBuyer = false;
  inWishlist = false;
  relatedProducts: Product[] = [];

  // Image Zoom State
  imgTransform = 'scale(1)';
  imgTransformOrigin = 'center center';

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private wishlistService: WishlistService,
    private recentlyViewedService: RecentlyViewedService,
    private orderService: OrderService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    console.log('ProductDetailComponent ngOnInit initialized');
    this.isLoggedIn = this.authService.isLoggedIn();
    this.isAdmin = this.authService.isAdmin();
    this.route.params.subscribe(p => {
      console.log('Route params:', p);
      this.productService.getProduct(p['id']).subscribe({
        next: prod => {
          console.log('Product fetched successfuly:', prod);
          this.product = prod;
          this.loading = false;
          this.recentlyViewedService.addProduct(prod._id);
          this.checkVerifiedBuyer();
          this.cdr.detectChanges();
          this.checkWishlist();
          this.fetchRelatedProducts();
        },
        error: (err) => {
          console.error('Failed to fetch product:', err);
          this.loading = false;
          this.router.navigate(['/products']);
        }
      });
    });
  }

  checkWishlist() {
    if (this.isLoggedIn && !this.isAdmin && this.product) {
      this.wishlistService.getWishlist().subscribe(wl => {
        this.inWishlist = wl.some((w: any) => w._id === this.product!._id);
      });
    }
  }

  checkVerifiedBuyer() {
    if (this.isLoggedIn && this.product) {
      this.orderService.checkPurchase(this.product._id).subscribe({
        next: (res) => {
          this.isVerifiedBuyer = res.purchased;
          this.cdr.detectChanges();
        }
      });
    }
  }

  isVerifiedReview(review: any): boolean {
    const user = this.authService.getCurrentUser();
    if (user && review.name === user.name && this.isVerifiedBuyer) return true;
    return !!review.isVerified;
  }

  onMouseMove(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    this.imgTransformOrigin = `${x}% ${y}%`;
    this.imgTransform = 'scale(2)';
  }

  onMouseLeave() {
    this.imgTransform = 'scale(1)';
    this.imgTransformOrigin = 'center center';
  }

  toggleWishlist() {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }
    if (!this.product) return;

    if (this.inWishlist) {
      this.wishlistService.removeFromWishlist(this.product._id).subscribe(() => {
        this.inWishlist = false;
        this.snackBar.open('Removed from wishlist', '✓', { duration: 2000 });
      });
    } else {
      this.wishlistService.addToWishlist(this.product._id).subscribe(() => {
        this.inWishlist = true;
        this.snackBar.open('Added to wishlist', '✓', { duration: 2000, panelClass: 'success-snack' });
      });
    }
  }

  getStarArray(rating: number) {
    const r = rating || 0;
    return Array(Math.max(0, Math.round(r))).fill(0);
  }

  getEmptyStarArray(rating: number) {
    const r = rating || 0;
    return Array(Math.max(0, 5 - Math.round(r))).fill(0);
  }

  decreaseQty() { if (this.qty > 1) this.qty--; }
  increaseQty() { if (this.product && this.qty < this.product.stock) this.qty++; }
  getDiscount() { return this.product && this.product.originalPrice ? Math.round((1 - this.product.price / this.product.originalPrice) * 100) : 0; }
  getSpecEntries() {
    if (!this.product || !this.product.specs) return [];
    const specs = this.product.specs;
    return Object.keys(specs).map((key) => ({ key, value: specs[key] }));
  }

  addToCart() {
    if (!this.product) return;
    if (!this.authService.isLoggedIn()) {
      this.snackBar.open('Please Login to continue Shopping', 'Login', { duration: 3000, panelClass: 'warning-snack' })
        .onAction().subscribe(() => this.router.navigate(['/login']));
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.addToCart(this.product, this.qty);
    this.snackBar.open(`${this.product.name} added to cart!`, '✓', { duration: 2000, panelClass: 'success-snack' });
  }

  buyNow() {
    if (!this.product) return;
    if (!this.authService.isLoggedIn()) {
      this.snackBar.open('Please Login to continue Shopping', 'Login', { duration: 3000, panelClass: 'warning-snack' })
        .onAction().subscribe(() => this.router.navigate(['/login']));
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.addToCart(this.product, this.qty);
    this.router.navigate(['/cart']);
  }

  submitReview() {
    if (!this.product) return;
    this.productService.addReview(this.product._id, this.reviewRating, this.reviewComment).subscribe({
      next: () => {
        this.snackBar.open('Review submitted!', '✓', { duration: 2000 });
        this.reviewRating = 0; this.reviewComment = '';
        this.productService.getProduct(this.product!._id).subscribe(p => this.product = p);
      },
      error: (err) => this.snackBar.open(err.error?.message || 'Error submitting review', 'Close', { duration: 3000 })
    });
  }

  fetchRelatedProducts() {
    if (!this.product) return;
    this.productService.getProducts({ category: this.product.category, limit: 5 }).subscribe({
      next: (res) => {
        this.relatedProducts = (res.products || []).filter((p: any) => p._id !== this.product!._id).slice(0, 4);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error fetching related products:', err)
    });
  }

  onImgError(e: any) { e.target.src = 'https://via.placeholder.com/500x400/1a1a2e/6366f1?text=Product'; }
}
