import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { Product, Order } from '../../models/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="admin-layout" (click)="openFilterDd=false; openStatusDd=''">

      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span>⚡</span> <span>Admin</span>
        </div>
        <nav class="sidebar-nav">
          <button class="nav-item" [class.active]="activeTab === 'overview'" (click)="activeTab='overview'">
            <mat-icon>dashboard</mat-icon> Overview
          </button>
          <button class="nav-item" [class.active]="activeTab === 'products'" (click)="activeTab='products'">
            <mat-icon>inventory_2</mat-icon> Products
          </button>
          <button class="nav-item" [class.active]="activeTab === 'categories'" (click)="activeTab='categories'">
            <mat-icon>category</mat-icon> Categories
            <span class="badge" *ngIf="categories.length > 0">{{categories.length}}</span>
          </button>
          <button class="nav-item" [class.active]="activeTab === 'orders'" (click)="activeTab='orders'">
            <mat-icon>receipt_long</mat-icon> Orders
            <span class="badge" *ngIf="pendingOrders > 0">{{pendingOrders}}</span>
          </button>
          <button class="nav-item" [class.active]="activeTab === 'users'" (click)="activeTab='users'">
            <mat-icon>people</mat-icon> Users
            <span class="badge" *ngIf="users.length > 0">{{users.length}}</span>
          </button>
          <button class="nav-item" [class.active]="activeTab === 'backup'" (click)="activeTab='backup'; loadBackups()">
            <mat-icon>settings_backup_restore</mat-icon> Backup
          </button>
        </nav>
        <div class="sidebar-footer">
          <a routerLink="/" class="store-link">
            <mat-icon>storefront</mat-icon> View Store
          </a>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="admin-main">

        <!-- TOP BAR -->
        <div class="topbar">
          <div>
            <h1 class="page-title">
              {{ activeTab === 'overview' ? 'Overview' : activeTab === 'products' ? 'Products' : activeTab === 'categories' ? 'Categories' : activeTab === 'users' ? 'Users' : activeTab === 'backup' ? 'Backup' : 'Orders' }}
            </h1>
            <p class="page-sub">Welcome back, Admin</p>
          </div>
          <div class="topbar-actions">
            <!-- Download Actions -->
            <button class="topbar-btn" *ngIf="activeTab === 'overview' || activeTab === 'orders'" (click)="downloadSalesReport()" [disabled]="downloadingSales">
              <mat-icon *ngIf="!downloadingSales">download</mat-icon>
              <div class="mini-spinner" *ngIf="downloadingSales" style="border-width:2px;width:14px;height:14px;"></div>
              {{downloadingSales ? 'Exporting...' : 'Export Sales CSV'}}
            </button>
            <button class="topbar-btn" *ngIf="activeTab === 'overview' || activeTab === 'products'" (click)="downloadProductReport()" [disabled]="downloadingProducts">
              <mat-icon *ngIf="!downloadingProducts">download</mat-icon>
              <div class="mini-spinner" *ngIf="downloadingProducts" style="border-width:2px;width:14px;height:14px;"></div>
              {{downloadingProducts ? 'Exporting...' : 'Export Products CSV'}}
            </button>
            <button class="topbar-btn" *ngIf="activeTab === 'backup'" (click)="createBackup()" [disabled]="creatingBackup">
              <mat-icon *ngIf="!creatingBackup">backup</mat-icon>
              <div class="mini-spinner" *ngIf="creatingBackup" style="border-width:2px;width:14px;height:14px;"></div>
              {{creatingBackup ? 'Creating Backup...' : 'New System Backup'}}
            </button>

            <!-- Add Entities Actions -->
            <button class="add-product-btn" *ngIf="activeTab === 'products'" (click)="openAddForm()">
              <mat-icon>add</mat-icon> Add Product
            </button>
            <button class="add-product-btn" *ngIf="activeTab === 'categories'" (click)="openCatForm()">
              <mat-icon>add</mat-icon> Add Category
            </button>
          </div>
        </div>

        <!-- OVERVIEW TAB -->
        <div *ngIf="activeTab === 'overview'" class="overview-wrap">

          <!-- Greeting -->
          <div class="ov-greeting">
            <div>
              <h2 class="ov-hello">Hello, Admin! 👑</h2>
              <p class="ov-sub">Here's what's happening in your store today.</p>
            </div>
          </div>

          <!-- Top Row: 4 stat cards + Revenue chart -->
          <div class="ov-top-row">

            <!-- Left: 4 stat cards in 2x2 -->
            <div class="ov-stats-grid">

              <div class="ov-stat-card">
                <div class="ov-stat-top">
                  <span class="ov-stat-label">Total Revenue</span>
                  <span class="ov-stat-icon blue-ico"><mat-icon>trending_up</mat-icon></span>
                </div>
                <div class="ov-stat-val">₹{{totalRevenue | number:'1.0-0'}}</div>
                <div class="ov-stat-trend up">▲ Live data</div>
              </div>

              <div class="ov-stat-card">
                <div class="ov-stat-top">
                  <span class="ov-stat-label">Total Orders</span>
                  <span class="ov-stat-icon green-ico"><mat-icon>receipt_long</mat-icon></span>
                </div>
                <div class="ov-stat-val">{{orders.length}}</div>
                <div class="ov-stat-trend" [class.up]="pendingOrders===0" [class.warn]="pendingOrders>0">
                  {{pendingOrders}} pending
                </div>
              </div>

              <div class="ov-stat-card">
                <div class="ov-stat-top">
                  <span class="ov-stat-label">Total Products</span>
                  <span class="ov-stat-icon purple-ico"><mat-icon>inventory_2</mat-icon></span>
                </div>
                <div class="ov-stat-val">{{products.length}}</div>
                <div class="ov-stat-trend up">▲ In catalogue</div>
              </div>

              <div class="ov-stat-card">
                <div class="ov-stat-top">
                  <span class="ov-stat-label">Categories</span>
                  <span class="ov-stat-icon orange-ico"><mat-icon>category</mat-icon></span>
                </div>
                <div class="ov-stat-val">{{categories.length}}</div>
                <div class="ov-stat-trend up">▲ Active</div>
              </div>

            </div>

            <!-- Right: Revenue bar chart -->
            <div class="ov-chart-card">
              <div class="ov-chart-header">
                <span class="ov-chart-title">Revenue</span>
                <span class="ov-chart-sub">Last 8 months</span>
              </div>
              <div class="ov-bar-chart">
                <div class="ov-bar-wrap" *ngFor="let b of revenueBars">
                  <div class="ov-bar" [style.height.%]="b.pct" [class.ov-bar-active]="b.active">
                    <span class="ov-bar-tip" *ngIf="b.active">₹{{b.val | number:'1.0-0'}}</span>
                  </div>
                  <span class="ov-bar-lbl">{{b.lbl}}</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Bottom Row: Orders card + Customers card + Donut chart -->
          <div class="ov-bottom-row">

            <!-- Orders summary -->
            <div class="ov-summary-card">
              <div class="ov-sum-icon ov-sum-check"><mat-icon>check_circle</mat-icon></div>
              <div class="ov-sum-val">{{orders.length}}</div>
              <div class="ov-sum-lbl">orders</div>
              <div class="ov-sum-desc">{{pendingOrders}} orders are <span class="ov-accent">awaiting</span> confirmation.</div>
            </div>

            <!-- Pending orders summary -->
            <div class="ov-summary-card">
              <div class="ov-sum-icon ov-sum-pending"><mat-icon>hourglass_empty</mat-icon></div>
              <div class="ov-sum-val">{{pendingOrders}}</div>
              <div class="ov-sum-lbl">pending</div>
              <div class="ov-sum-desc">Orders waiting to be <span class="ov-accent">processed</span> right now.</div>
            </div>

            <!-- Sales by category donut -->
            <div class="ov-donut-card">
              <div class="ov-chart-header">
                <span class="ov-chart-title">Sales by Category</span>
              </div>
              <div class="ov-donut-wrap">
                <!-- SVG donut -->
                <svg viewBox="0 0 120 120" class="ov-donut-svg">
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#1e1e2e" stroke-width="22"/>
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#6366f1" stroke-width="22"
                    [attr.stroke-dasharray]="(donutSlices[0]?.dash ?? 0) + ' ' + donutTotal"
                    [attr.stroke-dashoffset]="donutSlices[0]?.offset ?? 0" stroke-linecap="butt"/>
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#a855f7" stroke-width="22"
                    [attr.stroke-dasharray]="(donutSlices[1]?.dash ?? 0) + ' ' + donutTotal"
                    [attr.stroke-dashoffset]="donutSlices[1]?.offset ?? 0" stroke-linecap="butt"/>
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#f59e0b" stroke-width="22"
                    [attr.stroke-dasharray]="(donutSlices[2]?.dash ?? 0) + ' ' + donutTotal"
                    [attr.stroke-dashoffset]="donutSlices[2]?.offset ?? 0" stroke-linecap="butt"/>
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#10b981" stroke-width="22"
                    [attr.stroke-dasharray]="(donutSlices[3]?.dash ?? 0) + ' ' + donutTotal"
                    [attr.stroke-dashoffset]="donutSlices[3]?.offset ?? 0" stroke-linecap="butt"/>
                  <circle cx="60" cy="60" r="45" fill="none" stroke="#ef4444" stroke-width="22"
                    [attr.stroke-dasharray]="(donutSlices[4]?.dash ?? 0) + ' ' + donutTotal"
                    [attr.stroke-dashoffset]="donutSlices[4]?.offset ?? 0" stroke-linecap="butt"/>
                </svg>
                <!-- Legend -->
                <div class="ov-legend">
                  <div class="ov-legend-item" *ngFor="let s of donutSlices">
                    <span class="ov-legend-dot" [style.background]="s.color"></span>
                    <span class="ov-legend-name">{{s.label}}</span>
                    <span class="ov-legend-pct">{{s.pct | number:'1.0-0'}}%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- Recent Orders & Top Products -->
          <div class="ov-bottom-grid">
            
            <!-- Recent Orders Table -->
            <div class="ov-recent-card">
              <div class="ov-chart-header">
                <span class="ov-chart-title">Recent Orders</span>
                <button class="ov-view-all" (click)="activeTab='orders'">View all →</button>
              </div>
              <table class="ov-table">
                <thead><tr>
                  <th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let o of orders.slice(0,5)">
                    <td class="ov-mono">#{{o._id | slice:0:8}}</td>
                    <td>{{o.user?.name || 'Customer'}}</td>
                    <td><strong>₹{{o.totalPrice | number:'1.0-0'}}</strong></td>
                    <td><span class="ov-status" [class]="'s-'+o.status">{{o.status | titlecase}}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Top Products -->
            <div class="ov-recent-card">
              <div class="ov-chart-header">
                <span class="ov-chart-title">Top Selling Products</span>
              </div>
              <div class="top-prods-list">
                <div class="top-prod-item" *ngFor="let p of topProductsStats">
                  <img [src]="p.image || 'https://via.placeholder.com/40/f1f1f1/888?text=P'" (error)="onImgError($event)" class="tp-img" />
                  <div class="tp-info">
                    <div class="tp-name">{{p.name}}</div>
                    <div class="tp-cat">{{p.category}}</div>
                  </div>
                  <div class="tp-stats">
                    <div class="tp-sales">{{p.sales}} sales</div>
                    <div class="tp-rev">₹{{p.revenue | number:'1.0-0'}}</div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        <!-- PRODUCTS TAB -->
        <div *ngIf="activeTab === 'products'">
          <!-- Add/Edit Form -->
          <div class="section-card form-card" *ngIf="showForm">
            <div class="card-header">
              <h2>{{editingProduct ? 'Edit Product' : 'Add New Product'}}</h2>
              <button class="icon-close" (click)="cancelForm()"><mat-icon>close</mat-icon></button>
            </div>
            <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="product-form">
              <div class="form-grid">
                <div class="field">
                  <label>Product Name *</label>
                  <input formControlName="name" placeholder="e.g. iPhone 15 Pro" />
                </div>
                <div class="field">
                  <label>Brand *</label>
                  <input formControlName="brand" placeholder="e.g. Apple" />
                </div>
                <div class="field">
                  <label>Category *</label>
                  <select formControlName="category">
                    <option value="">Select category</option>
                    <option *ngFor="let c of categories" [value]="c.name">{{c.icon || '📦'}} {{c.name}}</option>
                  </select>
                </div>
                <div class="field">
                  <label>Price (₹) *</label>
                  <input formControlName="price" type="number" placeholder="0.00" />
                </div>
                <div class="field">
                  <label>Original Price (₹)</label>
                  <input formControlName="originalPrice" type="number" placeholder="0.00" />
                </div>
                <div class="field">
                  <label>Stock Qty *</label>
                  <input formControlName="stock" type="number" placeholder="0" />
                </div>
                <div class="field">
                  <label>Badge</label>
                  <input formControlName="badge" placeholder="e.g. NEW, HOT" />
                </div>
                <div class="field">
                  <label>Warranty</label>
                  <select formControlName="warranty">
                    <option value="No Warranty">No Warranty</option>
                    <option value="6 Months">6 Months</option>
                    <option value="1 Year">1 Year</option>
                    <option value="2 Years">2 Years</option>
                    <option value="3 Years">3 Years</option>
                  </select>
                </div>
                <div class="field">
                  <label>Delivery</label>
                  <select formControlName="deliveryType">
                    <option value="Free Delivery">🚚 Free Delivery</option>
                    <option value="Paid Delivery">💳 Paid Delivery</option>
                  </select>
                </div>
                <div class="field">
                  <label>Product Image</label>
                  <div class="upload-box" (click)="fileInput.click()" (dragover)="$event.preventDefault()" (drop)="onDrop($event)">
                    <div *ngIf="!imagePreview && !uploadingImg" class="upload-placeholder">
                      <mat-icon>cloud_upload</mat-icon>
                      <span>Click or drag image here</span>
                      <span class="upload-hint">PNG, JPG, WEBP — max 10MB</span>
                    </div>
                    <div *ngIf="uploadingImg && !imagePreview" class="upload-placeholder">
                      <div class="mini-spinner"></div>
                      <span>Reading file...</span>
                    </div>
                    <div *ngIf="imagePreview" class="preview-wrap">
                      <img [src]="imagePreview" class="preview-img" [style.opacity]="uploadingImg ? 0.5 : 1" />
                      <div *ngIf="uploadingImg" class="mini-spinner" style="position:absolute; top:50%; left:50%; margin:-14px 0 0 -14px; z-index:2;"></div>
                      <button type="button" class="remove-img" (click)="$event.stopPropagation(); removeImage()">×</button>
                    </div>
                  </div>
                  <input #fileInput type="file" accept="image/*" style="display:none" (change)="onFileSelect($event)" />
                </div>
              </div>
              <div class="field">
                <label>Description *</label>
                <textarea formControlName="description" rows="3" placeholder="Describe the product..."></textarea>
              </div>
              <div class="featured-row">
                <input type="checkbox" formControlName="featured" id="featured" />
                <label for="featured">Mark as Featured Product</label>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-cancel" (click)="cancelForm()">Cancel</button>
                <button type="submit" class="btn-save" [disabled]="productForm.invalid || saving">
                  {{saving ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product')}}
                </button>
              </div>
            </form>
          </div>

          <!-- Products Table -->
          <div class="section-card">
            <div class="card-header">
              <h2>All Products <span class="count-badge">{{products.length}}</span></h2>
            </div>
            <div class="loading-wrap" *ngIf="loadingProducts">
              <div class="spinner"></div>
            </div>
            <div class="table-wrap" *ngIf="!loadingProducts">
              <table class="data-table">
                <thead><tr>
                  <th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let p of products">
                    <td>
                      <div class="product-cell">
                        <img [src]="p.images[0]" [alt]="p.name" class="thumb" (error)="onImgError($event)" />
                        <div>
                          <div class="p-name">{{p.name}}</div>
                          <div class="p-brand">{{p.brand}}</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="cat-tag">{{p.category}}</span></td>
                    <td>
                      <div class="p-name">₹{{p.price | number:'1.0-0'}}</div>
                      <div class="p-brand" *ngIf="p.originalPrice > p.price">₹{{p.originalPrice | number:'1.0-0'}}</div>
                    </td>
                    <td>
                      <span [class.low]="p.stock < 10" [class.out]="p.stock === 0">
                        {{p.stock === 0 ? 'Out' : p.stock}}
                      </span>
                    </td>
                    <td>
                      <div class="action-btns">
                        <button class="btn-edit" (click)="editProduct(p)"><mat-icon>edit</mat-icon></button>
                        <button class="btn-del" (click)="deleteProduct(p._id)"><mat-icon>delete</mat-icon></button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- CATEGORIES TAB -->
        <div *ngIf="activeTab === 'categories'">
          <!-- Add/Edit Form -->
          <div class="section-card form-card" *ngIf="showCatForm">
            <div class="card-header">
              <h2>{{editingCat ? 'Edit Category' : 'Add New Category'}}</h2>
              <button class="icon-close" (click)="cancelCatForm()"><mat-icon>close</mat-icon></button>
            </div>
            <form [formGroup]="catForm" (ngSubmit)="saveCat()" class="product-form">
              <div class="field" style="margin-bottom:14px;">
                <label>Category Name *</label>
                <input formControlName="name" placeholder="e.g. Smartphones" />
              </div>
              <div class="field" style="margin-bottom:14px;">
                <label>Parent Category (Optional)</label>
                <select formControlName="parentCategory">
                  <option value="">None</option>
                  <option *ngFor="let c of categories" [value]="c._id">{{c.name}}</option>
                </select>
              </div>
              <div class="field" style="margin-bottom:14px;">
                <label>Category Image</label>
                <div class="upload-box" (click)="catFileInput.click()" (dragover)="$event.preventDefault()" (drop)="onCatDrop($event)">
                  <div *ngIf="!catImagePreview && !uploadingCatImg" class="upload-placeholder">
                    <mat-icon>cloud_upload</mat-icon>
                    <span>Click or drag image here</span>
                  </div>
                  <div *ngIf="uploadingCatImg && !catImagePreview" class="upload-placeholder">
                    <div class="mini-spinner"></div>
                    <span>Reading...</span>
                  </div>
                  <div *ngIf="catImagePreview" class="preview-wrap">
                    <img [src]="catImagePreview" class="preview-img" [style.opacity]="uploadingCatImg ? 0.5 : 1" />
                    <button type="button" class="remove-img" (click)="$event.stopPropagation(); removeCatImage()">×</button>
                  </div>
                </div>
                <input #catFileInput type="file" accept="image/*" style="display:none" (change)="onCatFileSelect($event)" />
              </div>
              <div class="field" style="margin-bottom:20px;">
                <label>Description</label>
                <textarea formControlName="description" rows="3" placeholder="Short description of this category..."></textarea>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-cancel" (click)="cancelCatForm()">Cancel</button>
                <button type="submit" class="btn-save" [disabled]="catForm.invalid || savingCat || uploadingCatImg">
                  {{savingCat ? 'Saving...' : (uploadingCatImg ? 'Processing Image...' : (editingCat ? 'Update' : 'Add Category'))}}
                </button>
              </div>
            </form>
          </div>

          <!-- Categories Grid -->
          <div class="section-card">
            <div class="card-header">
              <h2>All Categories <span class="count-badge">{{categories.length}}</span></h2>
              <button class="add-product-btn" style="min-width: 140px;" (click)="openCatForm()" *ngIf="!showCatForm">
                <mat-icon>add</mat-icon> Add Category
              </button>
            </div>
            <div class="loading-wrap" *ngIf="loadingCats && categories.length === 0"><div class="spinner"></div></div>
            <div *ngIf="!loadingCats || categories.length > 0">
              <div class="cat-grid" *ngIf="categories.length > 0">
                <div class="cat-card" *ngFor="let cat of categories" [style.border-color]="cat.color + '33'">
                  <div class="cat-icon" [style.background]="cat.color + '1a'" [style.color]="cat.color">
                    <img *ngIf="cat.image" [src]="cat.image" class="cat-img-thumb" (error)="onImgError($event)" />
                    <span *ngIf="!cat.image">{{cat.icon || '📦'}}</span>
                  </div>
                  <div class="cat-body">
                    <div class="cat-name">{{cat.name}}</div>
                    <div class="cat-slug">/{{cat.slug}}</div>
                    <div class="cat-desc" *ngIf="cat.parentCategory">
                      <span class="cat-tag" style="padding: 2px 6px; font-size: 0.7rem;">Child</span>
                    </div>
                    <div class="cat-desc" *ngIf="cat.description">{{cat.description}}</div>
                  </div>
                  <div class="cat-actions">
                    <button class="btn-edit" (click)="editCat(cat)" title="Edit"><mat-icon>edit</mat-icon></button>
                    <button class="btn-del" (click)="deleteCat(cat._id)" title="Delete"><mat-icon>delete</mat-icon></button>
                  </div>
                </div>
              </div>
              <div class="empty-wrap" *ngIf="categories.length === 0">
                <mat-icon>category</mat-icon>
                <p>No categories yet. Click "Add Category" to create one.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ORDERS TAB -->
        <div *ngIf="activeTab === 'orders'">
          <div class="section-card">
            <div class="card-header">
              <h2>All Orders <span class="count-badge">{{orders.length}}</span></h2>
              <!-- Custom filter dropdown -->
              <div class="custom-dd" (click)="$event.stopPropagation()">
                <button class="dd-trigger filter-sel" (click)="openFilterDd=!openFilterDd">
                  <span>{{orderFilter || 'All Status'}}</span>
                  <mat-icon>expand_more</mat-icon>
                </button>
                <div class="dd-menu" *ngIf="openFilterDd">
                  <div class="dd-item" (click)="orderFilter=''; filterOrders(); openFilterDd=false">All Status</div>
                  <div class="dd-item" (click)="orderFilter='Pending'; filterOrders(); openFilterDd=false">🕐 Pending</div>
                  <div class="dd-item" (click)="orderFilter='Processing'; filterOrders(); openFilterDd=false">⚙️ Processing</div>
                  <div class="dd-item" (click)="orderFilter='Shipped'; filterOrders(); openFilterDd=false">🚚 Shipped</div>
                  <div class="dd-item" (click)="orderFilter='Delivered'; filterOrders(); openFilterDd=false">✅ Delivered</div>
                  <div class="dd-item" (click)="orderFilter='Cancelled'; filterOrders(); openFilterDd=false">❌ Cancelled</div>
                </div>
              </div>
            </div>
            <div class="loading-wrap" *ngIf="loadingOrders"><div class="spinner"></div></div>
            <div class="table-wrap" *ngIf="!loadingOrders">
              <table class="data-table">
                <thead><tr>
                  <th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let o of filteredOrders">
                    <td class="mono">#{{o._id | slice:0:8}}...</td>
                    <td>
                      <div class="p-name">{{o.user?.name || 'N/A'}}</div>
                      <div class="p-brand">{{o.user?.email || ''}}</div>
                    </td>
                    <td>{{o.createdAt | date:'MMM d, y'}}</td>
                    <td>{{o.orderItems.length || 0}} items</td>
                    <td><strong>₹{{o.totalPrice | number:'1.2-2'}}</strong></td>
                    <td><span class="status-badge" [class]="'s-'+o.status.toLowerCase()">{{o.status | titlecase}}</span></td>
                    <td>
                      <div class="custom-dd" (click)="$event.stopPropagation()">
                        <button class="dd-trigger status-sel" [ngClass]="'st-'+o.status.toLowerCase()" (click)="openStatusDd === o._id ? openStatusDd='' : openStatusDd=o._id; $event.stopPropagation()">
                          <span>{{o.status}}</span>
                          <mat-icon>expand_more</mat-icon>
                        </button>
                        <div class="dd-menu" *ngIf="openStatusDd === o._id">
                          <div class="dd-item" (click)="updateOrderStatus(o._id,'Pending'); openStatusDd=''">🕐 Pending</div>
                          <div class="dd-item" (click)="updateOrderStatus(o._id,'Processing'); openStatusDd=''">⚙️ Processing</div>
                          <div class="dd-item" (click)="updateOrderStatus(o._id,'Shipped'); openStatusDd=''">🚚 Shipped</div>
                          <div class="dd-item" (click)="updateOrderStatus(o._id,'Delivered'); openStatusDd=''">✅ Delivered</div>
                          <div class="dd-item" (click)="updateOrderStatus(o._id,'Cancelled'); openStatusDd=''">❌ Cancelled</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="empty-wrap" *ngIf="filteredOrders.length === 0">
                <mat-icon>receipt_long</mat-icon>
                <p>No orders found</p>
              </div>
            </div>
          </div>
        </div>

        <!-- USERS TAB -->
        <div *ngIf="activeTab === 'users'">
          <div class="section-card">
            <div class="card-header">
              <h2>Manage Users <span class="count-badge">{{users.length}}</span></h2>
            </div>
            <div class="loading-wrap" *ngIf="loadingUsers"><div class="spinner"></div></div>
            <div class="table-wrap" *ngIf="!loadingUsers">
              <table class="data-table">
                <thead><tr>
                  <th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let u of users">
                    <td>
                      <div class="product-cell">
                        <div class="thumb" style="display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg,var(--neon-purple),var(--neon-cyan)); color: #000; font-weight: 800; border-radius: 50%; box-shadow: var(--glow-cyan);">
                          {{u.name.charAt(0).toUpperCase()}}
                        </div>
                        <div>
                          <div class="p-name">{{u.name}}</div>
                          <div class="cat-tag" *ngIf="u.role === 'admin'">Admin</div>
                        </div>
                      </div>
                    </td>
                    <td><div class="p-brand" style="margin-top: 0; font-size: 0.85rem; font-weight: 700;">{{u.email}}</div></td>
                    <td>
                      <span class="status-badge" [ngClass]="u.role === 'admin' ? 's-delivered' : 's-pending'">
                        {{u.role | titlecase}}
                      </span>
                    </td>
                    <td>{{u.createdAt | date:'mediumDate'}}</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn-edit" (click)="toggleBlockUser(u)" [title]="u.isBlocked ? 'Unblock User' : 'Block User'" [disabled]="u._id === currentUser?._id || u.role === 'admin'" [style.opacity]="u._id === currentUser?._id || u.role === 'admin' ? 0.2 : 1">
                          <mat-icon>{{u.isBlocked ? 'lock_open' : 'block'}}</mat-icon>
                        </button>
                        <button class="btn-del" (click)="deleteUser(u._id)" title="Delete User" [disabled]="u._id === currentUser?._id" [style.opacity]="u._id === currentUser?._id ? 0.2 : 1">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="empty-wrap" *ngIf="!loadingUsers && users.length === 0">
              <mat-icon>people</mat-icon>
              <p>No users found in the system.</p>
            </div>
          </div>
        </div>

        <!-- BACKUP TAB -->
        <div *ngIf="activeTab === 'backup'">
          <div class="section-card">
            <div class="card-header">
              <h2>System Backups <span class="count-badge">{{backups.length}}</span></h2>
              <button class="add-product-btn" (click)="createBackup()" [disabled]="creatingBackup">
                <mat-icon *ngIf="!creatingBackup">backup</mat-icon>
                <div class="mini-spinner" *ngIf="creatingBackup" style="border-width:2px;width:14px;height:14px;border-top-color:#fff;"></div>
                {{creatingBackup ? 'Optimizing & Saving...' : 'Create Backup Now'}}
              </button>
            </div>
            
            <div class="ov-greeting" style="padding:0 24px 24px; margin-top:-10px;">
              <p class="ov-sub">Protect your store data. Each backup includes Users, Products, Orders, and Categories.</p>
            </div>

            <div class="loading-wrap" *ngIf="loadingBackups"><div class="spinner"></div></div>
            
            <div class="table-wrap" *ngIf="!loadingBackups">
              <table class="data-table">
                <thead><tr>
                  <th>Backup File</th><th>Size</th><th>Created By</th><th>Date</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let b of backups">
                    <td>
                      <div class="product-cell">
                        <div class="thumb" style="display: flex; align-items: center; justify-content: center; background: rgba(0,240,255,0.1); color: var(--neon-cyan);">
                          <mat-icon>insert_drive_file</mat-icon>
                        </div>
                        <div>
                          <div class="p-name">{{b.filename}}</div>
                          <div class="p-brand">System Snapshot</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="cat-tag">{{b.size}}</span></td>
                    <td>{{b.createdBy?.name || 'Admin'}}</td>
                    <td>{{b.createdAt | date:'medium'}}</td>
                    <td>
                      <button class="topbar-btn" (click)="downloadBackup(b)" style="padding: 6px 12px; font-size: 0.8rem;">
                        <mat-icon style="font-size: 16px; width: 16px; height: 16px;">download</mat-icon> Download
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="empty-wrap" *ngIf="backups.length === 0 && !loadingBackups">
                <mat-icon>cloud_off</mat-icon>
                <p>No backups found. Create your first backup to secure your data.</p>
              </div>
            </div>
          </div>

          <!-- Quick Reports Row -->
          <div class="ov-bottom-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); margin-top:24px;">
            <div class="ov-recent-card" style="padding:24px;">
              <h3 style="color:var(--neon-cyan); margin-bottom:12px;">Sales Summary</h3>
              <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:20px;">Download a detailed CSV report of all orders and revenue.</p>
              <button class="add-product-btn" style="width:100%;" (click)="downloadSalesReport()">
                <mat-icon>download</mat-icon> Export Sales CSV
              </button>
            </div>
            <div class="ov-recent-card" style="padding:24px;">
              <h3 style="color:var(--neon-purple); margin-bottom:12px;">Inventory Status</h3>
              <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:20px;">Get a snapshot of current stock levels across all categories.</p>
              <button class="add-product-btn" style="width:100%; background:var(--neon-purple)!important; box-shadow:var(--glow-purple)!important;" (click)="downloadProductReport()">
                <mat-icon>download</mat-icon> Export Inventory CSV
              </button>
            </div>
          </div>
        </div>

      </main>
    </div>
  `,
  styles: [`
    /* ═══════════ LAYOUT & GLASSMORPHISM ═══════════ */
    .admin-layout { 
      display: flex; 
      height: 100vh; 
      /* Darker animated gradient background */
      background: linear-gradient(-45deg, #0a0a0f, #1a1a2e, #16213e, #0f3460);
      background-size: 400% 400%;
      animation: gradientBG 15s ease infinite;
      font-family: 'Inter', -apple-system, sans-serif;
      overflow: hidden;
      color: var(--text-main);
    }
    
    @keyframes gradientBG {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .dashboard-container {
      display: flex;
      width: 100%;
      max-width: 1400px;
      height: calc(100vh - 48px);
      /* Darker Glassmorphism pane */
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--border-color);
      border-radius: 24px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5);
      overflow: hidden;
    }

    /* ═══════════ SIDEBAR ═══════════ */
    .sidebar {
      width: 240px; 
      flex-shrink: 0; 
      background: rgba(10, 10, 15, 0.8); /* Refined dark sidebar */
      backdrop-filter: blur(15px);
      border-right: 1px solid var(--border-color);
      display: flex; 
      flex-direction: column;
      color: var(--text-main);
    }
    .sidebar-brand {
      display: flex; align-items: center; gap: 12px;
      font-size: 1.25rem; font-weight: 800; color: var(--text-main);
      padding: 24px 24px 20px; 
      border-bottom: 1px solid var(--border-color);
      text-shadow: var(--glow-cyan);
    }
    .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 6px; }
    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px; border-radius: 12px; border: none;
      background: none; cursor: pointer; color: var(--text-muted);
      font-size: 0.9rem; font-weight: 600; font-family: inherit;
      width: 100%; text-align: left; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }
    .nav-item mat-icon { font-size: 20px !important; width: 20px; height: 20px; }
    .nav-item:hover { background: rgba(255,255,255,0.05); color: var(--text-main); transform: translateX(4px); }
    .nav-item.active { 
      background: var(--neon-cyan); 
      color: #000; 
      font-weight: 800; 
      box-shadow: var(--glow-cyan);
    }
    .badge {
      margin-left: auto; background: var(--neon-pink); color: white;
      font-size: 0.7rem; font-weight: 800; padding: 2px 8px; border-radius: 20px;
      box-shadow: var(--glow-pink);
    }
    .sidebar-footer { padding: 16px 12px; border-top: 1px solid var(--border-color); }
    .store-link {
      display: flex; align-items: center; gap: 12px;
      color: var(--text-muted); text-decoration: none; font-size: 0.9rem; font-weight: 600;
      padding: 12px 16px; border-radius: 12px; transition: all 0.3s;
    }
    .store-link mat-icon { font-size: 20px !important; width: 20px; height: 20px; }
    .store-link:hover { background: rgba(255, 255, 255, 0.05); color: var(--neon-cyan); text-shadow: var(--glow-cyan); }
    /* ═══════════ MAIN CONTENT ═══════════ */
    .admin-main { flex: 1; padding: 32px 40px; overflow-y: auto; overflow-x: hidden; }
    
    /* Custom Scrollbar for Main */
    .admin-main::-webkit-scrollbar { width: 8px; }
    .admin-main::-webkit-scrollbar-track { background: transparent; }
    .admin-main::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .admin-main::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }

    .topbar {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 32px; flex-wrap: wrap; gap: 16px;
    }
    .page-title { font-size: 2rem; font-weight: 800; color: var(--text-main); letter-spacing: -0.5px; margin-bottom: 6px; text-shadow: var(--glow-cyan); }
    .page-sub { color: var(--text-muted); font-size: 0.95rem; font-weight: 500; }
    
    .topbar-actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .topbar-btn {
      display: flex; align-items: center; gap: 8px;
      background: rgba(0,0,0,0.3); color: var(--text-main); border: 1px solid var(--border-color);
      border-radius: 12px; padding: 10px 16px; font-size: 0.85rem;
      font-weight: 700; cursor: pointer; font-family: inherit; 
      transition: all 0.2s;
    }
    .topbar-btn:hover:not([disabled]) { border-color: var(--neon-cyan); box-shadow: 0 0 10px rgba(0,240,255,0.2); transform: translateY(-1px); }
    .topbar-btn[disabled] { opacity: 0.5; cursor: not-allowed; }
    .topbar-btn mat-icon { font-size: 18px !important; width: 18px; height: 18px; color: var(--neon-cyan); }
    
    .add-product-btn {
      display: flex; align-items: center; gap: 8px;
      background: var(--neon-purple); 
      color: white; border: none;
      border-radius: 12px; padding: 10px 18px; font-size: 0.9rem;
      font-weight: 800; cursor: pointer; font-family: inherit; 
      transition: all 0.3s; box-shadow: var(--glow-purple);
    }
    .add-product-btn:hover { background: #b050f7; transform: translateY(-2px); box-shadow: 0 0 25px rgba(168, 85, 247, 0.8); }
    .add-product-btn mat-icon { font-size: 20px !important; }

    /* ═══════════ OVERVIEW TAB ═══════════ */
    .overview-wrap { display: flex; flex-direction: column; gap: 24px; }
    .ov-greeting { margin-bottom: 8px; }
    .ov-hello { font-size: 1.8rem; font-weight: 800; color: var(--text-main); margin: 0 0 6px; text-shadow: var(--glow-cyan); }
    .ov-sub { color: var(--text-muted); font-size: 0.95rem; font-weight: 500; margin: 0; }

    /* Top row */
    .ov-top-row { display: grid; grid-template-columns: 1fr 1.5fr; gap: 24px; }
    .ov-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    
    .ov-stat-card {
      border-radius: 20px; padding: 20px 24px;
      display: flex; flex-direction: column; justify-content: space-between;
      color: white; box-shadow: 0 8px 25px rgba(0,0,0,0.3);
      position: relative; overflow: hidden;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .ov-stat-card::after {
      content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%);
      pointer-events: none;
    }
    
    /* Vibrant Gradients for Stats Cards */
    .ov-stats-grid .ov-stat-card:nth-child(1) { background: linear-gradient(135deg, #4facfe, #00f2fe); box-shadow: 0 0 20px rgba(79,172,254,0.3); } /* Cyan */
    .ov-stats-grid .ov-stat-card:nth-child(2) { background: linear-gradient(135deg, #f64f59, #c471ed); box-shadow: 0 0 20px rgba(246,79,89,0.3); } /* Pink/Purple */
    .ov-stats-grid .ov-stat-card:nth-child(3) { background: linear-gradient(135deg, #20bf55, #01baef); box-shadow: 0 0 20px rgba(32,191,85,0.3); } /* Green/Blue */
    .ov-stats-grid .ov-stat-card:nth-child(4) { background: linear-gradient(135deg, #a855f7, #6366f1); box-shadow: 0 0 20px rgba(168,85,247,0.3); } /* Purple */

    .ov-stat-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; z-index: 1; }
    .ov-stat-label { font-size: 0.85rem; font-weight: 600; opacity: 0.9; }
    .ov-stat-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.2); backdrop-filter: blur(5px); }
    .ov-stat-icon mat-icon { font-size: 20px !important; width: 20px; height: 20px; }
    .ov-stat-val { font-size: 1.8rem; font-weight: 800; margin-bottom: 8px; z-index: 1; text-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .ov-stat-trend { font-size: 0.75rem; font-weight: 700; z-index: 1; display: inline-flex; align-items: center; gap: 4px; background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 12px; backdrop-filter: blur(4px); }
    /* Revenue bar chart */
    .ov-chart-card {
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: 20px; padding: 24px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
    }
    .ov-chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .ov-chart-title { font-size: 1.1rem; font-weight: 800; color: var(--text-main); }
    .ov-chart-sub { font-size: 0.8rem; font-weight: 700; color: var(--neon-cyan); background: rgba(0,240,255,0.1); padding: 4px 10px; border-radius: 12px; }
    .ov-bar-chart { display: flex; align-items: flex-end; gap: 12px; height: 160px; padding-bottom: 24px; position: relative; }
    .ov-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; height: 100%; justify-content: flex-end; }
    .ov-bar {
      width: 100%; max-width: 40px; border-radius: 8px 8px 0 0; 
      background: linear-gradient(to top, rgba(0,240,255,0.1), rgba(0,240,255,0.3));
      min-height: 8px; position: relative; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .ov-bar:hover { background: linear-gradient(to top, rgba(99,102,241,0.4), rgba(99,102,241,0.7)); cursor: pointer; transform: scaleY(1.02); }
    .ov-bar.ov-bar-active { 
      background: linear-gradient(to top, var(--neon-cyan), var(--neon-purple));
      box-shadow: 0 0 15px rgba(0, 240, 255, 0.4);
    }
    .ov-bar-tip {
      position: absolute; top: -30px; left: 50%; transform: translateX(-50%);
      font-size: 0.7rem; font-weight: 700; color: white; white-space: nowrap; 
      background: #1e1e2f; padding: 4px 8px; border-radius: 8px;
    }
    .ov-bar-tip::after { content:''; position: absolute; bottom:-4px; left:50%; transform:translateX(-50%); border-width:4px 4px 0; border-style:solid; border-color:#1e1e2f transparent transparent transparent; }
    .ov-bar-lbl { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); white-space: nowrap; }

    /* Bottom row */
    .ov-bottom-row { display: grid; grid-template-columns: 1fr 1fr 1.8fr; gap: 24px; }
    .ov-summary-card {
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(12px); border: 1px solid var(--border-color);
      border-radius: 20px; padding: 24px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    }
    .ov-sum-icon { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.2); }
    .ov-sum-icon mat-icon { font-size: 26px !important; }
    .ov-sum-check { background: linear-gradient(135deg, #10b981, #059669); color: white; box-shadow: 0 0 15px rgba(16,185,129,0.3); }
    .ov-sum-pending { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; box-shadow: 0 0 15px rgba(245,158,11,0.3); }
    .ov-sum-val { font-size: 2.5rem; font-weight: 900; color: var(--text-main); line-height: 1; text-shadow: var(--glow-cyan); }
    .ov-sum-lbl { font-size: 0.9rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: var(--neon-cyan); margin: 8px 0 12px; }
    .ov-sum-desc { font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; font-weight: 500; }
    .ov-accent { color: var(--neon-cyan); font-weight: 700; }

    /* Donut card */
    .ov-donut-card {
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(12px); border: 1px solid var(--border-color);
      border-radius: 20px; padding: 24px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    }
    .ov-donut-wrap { display: flex; align-items: center; justify-content: center; gap: 30px; margin-top: 10px; }
    .ov-donut-svg { width: 140px; flex-shrink: 0; transform: rotate(-90deg); filter: drop-shadow(0 0 10px rgba(0,240,255,0.2)); }
    .ov-legend { display: flex; flex-direction: column; gap: 12px; }
    .ov-legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; font-weight: 600; color: var(--text-main); }
    .ov-legend-dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.1); box-shadow: 0 0 5px rgba(0,0,0,0.3); }
    .ov-legend-name { flex: 1; min-width: 90px; }
    .ov-legend-pct { color: var(--neon-cyan); font-weight: 800; font-size: 0.9rem; }

    /* Recent orders table */
    .ov-recent-card {
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(12px); border: 1px solid var(--border-color);
      border-radius: 20px; padding: 24px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    }
    .ov-view-all { 
      background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); color: var(--neon-cyan); font-weight: 700; 
      padding: 8px 16px; border-radius: 12px; font-size: 0.85rem; cursor: pointer; 
      transition: all 0.2s;
    }
    .ov-view-all:hover { background: var(--neon-cyan); color: #000; transform: translateY(-1px); box-shadow: var(--glow-cyan); }
    .ov-table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 8px; }
    .ov-table th { 
      text-align: left; font-size: 0.75rem; color: var(--text-muted); font-weight: 800; 
      padding: 12px 16px; text-transform: uppercase; letter-spacing: 1px; 
      border-bottom: 2px solid var(--border-color); 
    }
    .ov-table td { 
      padding: 14px 16px; font-size: 0.9rem; font-weight: 600; color: var(--text-main); 
      border-bottom: 1px solid var(--border-color); 
    }
    .ov-table tr:hover td { background: rgba(255,255,255,0.03); }
    .ov-table tr:last-child td { border-bottom: none; }
    .ov-table td strong { color: var(--text-main); font-weight: 800; }
    .ov-mono { font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: var(--neon-cyan); font-weight: 700; }
    .ov-status { padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }

    .ov-bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .top-prods-list { display: flex; flex-direction: column; gap: 12px; }
    .top-prod-item { display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 12px; }
    .tp-img { width: 44px; height: 44px; border-radius: 8px; object-fit: contain; background: rgba(255,255,255,0.05); }
    .tp-info { flex: 1; min-width: 0; }
    .tp-name { font-size: 0.85rem; font-weight: 800; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tp-cat { font-size: 0.72rem; color: var(--neon-cyan); font-weight: 700; text-transform: uppercase; }
    .tp-stats { text-align: right; }
    .tp-sales { font-size: 0.75rem; font-weight: 800; color: var(--text-main); }
    .tp-rev { font-size: 0.7rem; color: var(--text-muted); font-weight: 600; }

    /* ═══════════ COMMON SECTION CARDS (Other Tabs) ═══════════ */
    .section-card {
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      overflow: hidden; margin-bottom: 24px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
    }
    .card-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid var(--border-color);
    }
    .card-header h2 { font-size: 1.2rem; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 12px; margin: 0; text-shadow: var(--glow-cyan); }
    .count-badge { background: var(--neon-purple); color: white; font-size: 0.8rem; font-weight: 700; padding: 2px 10px; border-radius: 20px; box-shadow: var(--glow-purple); }
    .icon-close { background: rgba(255,255,255,0.1); border: none; cursor: pointer; color: var(--text-main); display: flex; padding: 6px; border-radius: 50%; transition: all 0.2s;}
    .icon-close:hover { background: var(--neon-pink); color: white; transform: rotate(90deg); box-shadow: var(--glow-pink); }
    
    /* Tables */
    .table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .data-table th {
      background: rgba(255, 255, 255, 0.03); color: var(--text-muted); font-size: 0.75rem;
      text-transform: uppercase; letter-spacing: 1px; padding: 14px 20px;
      text-align: left; font-weight: 800; white-space: nowrap;
      border-bottom: 2px solid var(--border-color);
    }
    .data-table td { padding: 16px 20px; border-bottom: 1px solid var(--border-color); color: var(--text-main); vertical-align: middle; font-weight: 600; font-size: 0.9rem; }
    .data-table tr:hover td { background: rgba(255,255,255,0.04); }
    .data-table tr:last-child td { border-bottom: none; }
    .product-cell { display: flex; align-items: center; gap: 16px; }
    .thumb { width: 50px; height: 50px; object-fit: contain; border-radius: 12px; background: rgba(255,255,255,0.05); flex-shrink: 0; border: 1px solid var(--border-color); }
    .p-name { font-weight: 800; font-size: 0.95rem; color: var(--text-main); }
    .p-brand { font-size: 0.8rem; color: var(--text-muted); font-weight: 700; margin-top: 2px; }
    .cat-tag { background: rgba(0,240,255,0.1); color: var(--neon-cyan); padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; border: 1px solid rgba(0,240,255,0.2); }
    .mono { font-family: 'JetBrains Mono', monospace; font-weight: 800; color: var(--neon-cyan); font-size: 0.9rem; }
    .low { color: var(--neon-pink); font-weight: 800; text-shadow: var(--glow-pink); }
    .out { color: var(--neon-pink); font-weight: 800; text-shadow: var(--glow-pink); }
    
    .action-btns { display: flex; gap: 8px; }
    .btn-edit, .btn-del {
      background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); cursor: pointer; width: 38px; height: 38px;
      border-radius: 10px; display: flex; align-items: center; justify-content: center; 
      transition: all 0.2s;
    }
    .btn-edit mat-icon { color: var(--neon-cyan); font-size: 20px !important; }
    .btn-del mat-icon { color: var(--neon-pink); font-size: 20px !important; }
    .btn-edit:hover { background: var(--neon-cyan); transform: translateY(-2px); box-shadow: var(--glow-cyan); } .btn-edit:hover mat-icon { color: #000; }
    .btn-del:hover { background: var(--neon-pink); transform: translateY(-2px); box-shadow: var(--glow-pink); } .btn-del:hover mat-icon { color: #fff; }

    /* STATUS BADGES */
    .status-badge { padding: 6px 14px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; white-space: nowrap; text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 0 0 10px rgba(0,0,0,0.2); }
    .s-pending { background: rgba(245,158,11,0.1); color: #f59e0b; border: 1px solid rgba(245,158,11,0.2); }
    .s-processing { background: rgba(59,130,246,0.1); color: #3b82f6; border: 1px solid rgba(59,130,246,0.2); }
    .s-shipped { background: rgba(168,85,247,0.1); color: #a855f7; border: 1px solid rgba(168,85,247,0.2); }
    .s-delivered { background: rgba(16,185,129,0.1); color: #10b981; border: 1px solid rgba(16,185,129,0.2); }
    .s-cancelled { background: rgba(239,68,68,0.1); color: #ef4444; border: 1px solid rgba(239,68,68,0.2); }
    /* ═══════════ CUSTOM DROPDOWNS ═══════════ */
    .custom-dd { position: relative; display: inline-block; }
    .dd-trigger {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 0.85rem; font-weight: 700;
      color: var(--text-main); font-family: inherit;
      cursor: pointer; transition: all 0.2s;
      white-space: nowrap;
    }
    .dd-trigger mat-icon { font-size: 18px !important; width: 18px; height: 18px; color: var(--neon-cyan); flex-shrink: 0; }
    .dd-trigger:hover { border-color: var(--neon-cyan); box-shadow: 0 0 10px rgba(0,240,255,0.15); }
    /* Coloured borders per status */
    .dd-trigger.st-pending   { border-color: rgba(245,158,11,0.4);  color: #f59e0b; }
    .dd-trigger.st-processing{ border-color: rgba(59,130,246,0.4);  color: #3b82f6; }
    .dd-trigger.st-shipped   { border-color: rgba(168,85,247,0.4);  color: #a855f7; }
    .dd-trigger.st-delivered { border-color: rgba(16,185,129,0.4);  color: #10b981; }
    .dd-trigger.st-cancelled { border-color: rgba(239,68,68,0.4);   color: #ef4444; }
    .dd-menu {
      position: absolute; right: 0; top: calc(100% + 6px); z-index: 9999; min-width: 160px;
      background: #0f0f1a;
      border: 1px solid var(--border-color);
      border-radius: 14px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,240,255,0.05);
      overflow: hidden;
      animation: ddFadeIn 0.15s ease;
    }
    @keyframes ddFadeIn { from { opacity:0; transform: translateY(-6px); } to { opacity:1; transform: translateY(0); } }
    .dd-item {
      padding: 11px 18px;
      font-size: 0.85rem; font-weight: 700;
      color: var(--text-main); cursor: pointer;
      transition: background 0.15s, color 0.15s;
      border-bottom: 1px solid rgba(255,255,255,0.04);
    }
    .dd-item:last-child { border-bottom: none; }
    .dd-item:hover { background: rgba(0,240,255,0.08); color: var(--neon-cyan); }

    /* FORMS */
    .product-form { padding: 24px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; margin-bottom: 20px; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    .field label { font-size: 0.85rem; font-weight: 800; color: var(--text-main); }
    .field input, .field select, .field textarea {
      border: 1px solid var(--border-color); border-radius: 12px; padding: 12px 16px;
      font-size: 0.95rem; font-weight: 600; color: var(--text-main); outline: none; font-family: inherit;
      background: rgba(0,0,0,0.2);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .field input:focus, .field select:focus, .field textarea:focus {
      border-color: var(--neon-cyan); background: rgba(0,0,0,0.4); box-shadow: 0 0 15px rgba(0,240,255,0.1);
    }
    .field textarea { resize: vertical; min-height: 100px; }
    .upload-box {
      border: 2px dashed var(--border-color); border-radius: 16px; cursor: pointer;
      transition: all 0.3s; overflow: hidden; min-height: 120px;
      background: rgba(0,0,0,0.1);
    }
    .upload-box:hover { border-color: var(--neon-cyan); background: rgba(0,240,255,0.05); }
    .upload-placeholder {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 10px; padding: 24px; color: var(--text-muted);
    }
    .upload-placeholder mat-icon { font-size: 40px !important; color: var(--neon-cyan); text-shadow: var(--glow-cyan); }
    .upload-placeholder span { font-size: 0.9rem; font-weight: 800; }
    .upload-hint { font-size: 0.75rem !important; color: var(--text-muted); font-weight: 600 !important; }
    .preview-wrap { position: relative; width: 100%; height: 160px; }
    .preview-img { width: 100%; height: 160px; object-fit: contain; display: block; border-radius: 12px; }
    .remove-img {
      position: absolute; top: 10px; right: 10px;
      background: var(--neon-pink); color: white; border: 2px solid rgba(255,255,255,0.2);
      border-radius: 50%; width: 30px; height: 30px; font-size: 1.2rem; font-weight: bold;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      box-shadow: var(--glow-pink); transition: transform 0.2s;
    }
    .remove-img:hover { transform: scale(1.1); }
    .mini-spinner { width: 28px; height: 28px; border: 3px solid rgba(0,240,255,0.1); border-top-color: var(--neon-cyan); border-radius: 50%; animation: spin 0.7s linear infinite; margin-bottom: 8px; }
    
    .featured-row {
      display: flex; align-items: center; gap: 10px; margin: 16px 0 24px;
      font-size: 0.95rem; color: var(--text-main); font-weight: 800; cursor: pointer;
      background: rgba(255,255,255,0.05); padding: 12px 16px; border-radius: 12px; border: 1px solid var(--border-color);
      width: fit-content; transition: background 0.2s;
    }
    .featured-row:hover { background: rgba(255,255,255,0.1); }
    .featured-row input { accent-color: var(--neon-cyan); width: 20px; height: 20px; cursor: pointer; }
    
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 20px; border-top: 1px solid var(--border-color); }
    .btn-cancel {
      background: rgba(255,255,255,0.05); border: 1px solid var(--border-color); border-radius: 12px;
      padding: 12px 24px; font-size: 0.95rem; font-weight: 800; cursor: pointer;
      color: var(--text-muted); font-family: inherit; transition: all 0.2s;
    }
    .btn-cancel:hover { background: rgba(255,255,255,0.1); color: var(--text-main); }
    .btn-save {
      background: var(--neon-cyan); 
      color: #000; border: none; border-radius: 12px;
      padding: 12px 32px; font-size: 0.95rem; font-weight: 900; cursor: pointer;
      font-family: inherit; transition: all 0.3s; box-shadow: var(--glow-cyan);
    }
    .btn-save:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 0 25px rgba(0,240,255,0.6); }
    .btn-save:disabled { background: var(--surface-light); box-shadow: none; cursor: not-allowed; transform: none; color: var(--text-muted); }
    
    /* Utilities */
    .loading-wrap { display: flex; justify-content: center; padding: 60px; }
    .spinner { width: 40px; height: 40px; border: 4px solid rgba(0,240,255,0.1); border-top-color: var(--neon-cyan); border-radius: 50%; animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
    .empty-wrap { text-align: center; padding: 60px 20px; color: var(--text-muted); font-weight: 700; font-size: 1.1rem; }
    .empty-wrap mat-icon { font-size: 64px !important; display: block; margin: 0 auto 16px; color: rgba(0,240,255,0.2); width: 64px; height: 64px; }
    
    /* Categories Grid */
    .cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 24px; }
    .cat-card { 
      display: flex; align-items: flex-start; gap: 16px; 
      background: rgba(0, 0, 0, 0.3); backdrop-filter: blur(10px);
      border: 1px solid var(--border-color); border-radius: 20px; padding: 20px; 
      transition: all 0.3s; position: relative;
    }
    .cat-card:hover { transform: translateY(-4px); border-color: var(--neon-cyan); box-shadow: 0 0 20px rgba(0,240,255,0.15); background: rgba(0,0,0,0.4); }
    .cat-icon { font-size: 2rem; width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: rgba(255,255,255,0.05); overflow: hidden; }
    .cat-img-thumb { width: 100%; height: 100%; object-fit: cover; }
    .cat-body { flex: 1; min-width: 0; }
    .cat-name { font-weight: 800; font-size: 1.1rem; color: var(--text-main); text-shadow: var(--glow-cyan); }
    .cat-slug { font-size: 0.8rem; font-weight: 700; color: var(--neon-cyan); font-family: 'JetBrains Mono', monospace; margin-top: 4px; }
    .cat-desc { font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cat-actions { display: flex; flex-direction: column; gap: 8px; }

    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AdminComponent implements OnInit {
  activeTab = 'overview';

  products: Product[] = [];
  orders: Order[] = [];
  categories: any[] = [];
  filteredOrders: Order[] = [];
  loadingProducts = true;
  loadingOrders = true;
  loadingCats = false;
  showForm = false;
  showCatForm = false;
  editingProduct: Product | null = null;
  editingCat: any = null;
  saving = false;
  savingCat = false;

  users: any[] = [];
  loadingUsers = false;
  backups: any[] = [];
  loadingBackups = false;
  creatingBackup = false;

  currentUser: any = null;

  orderFilter = '';
  openFilterDd = false;
  openStatusDd = '';
  totalRevenue = 0;
  pendingOrders = 0;
  revenueBars: { lbl: string; val: number; pct: number; active: boolean }[] = [];
  donutSlices: { label: string; color: string; pct: number; dash: number; offset: number }[] = [];
  donutTotal = 283; // 2 * PI * 45 ≈ 283
  topProductsStats: any[] = [];

  productForm: FormGroup;
  catForm: FormGroup;
  imagePreview: string | null = null;
  uploadingImg = false;
  uploadedImageUrl: string | null = null;
  
  catImagePreview: string | null = null;
  uploadingCatImg = false;
  uploadedCatImageUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private orderService: OrderService,
    private authService: AuthService,
    private categoryService: CategoryService,
    private router: Router,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.catForm = this.fb.group({
      name: ['', Validators.required],
      icon: ['📦'],
      image: [''],
      color: ['#0071e3'],
      description: [''],
      parentCategory: ['']
    });
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      brand: ['', Validators.required],
      category: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      originalPrice: [0],
      stock: [0, [Validators.required, Validators.min(0)]],
      badge: [''],
      imageUrl: [''],
      featured: [false],
      warranty: ['No Warranty'],
      deliveryType: ['Free Delivery']
    });
  }

  ngOnInit() {
    if (!this.authService.isAdmin()) {
      this.snackBar.open('Access denied. Admin only.', 'Close', { duration: 3000 });
      this.router.navigate(['/']);
      return;
    }
    this.currentUser = this.authService.getCurrentUser();
    this.loadProducts();
    this.loadOrders();
    this.loadCategories();
    this.loadUsers();
    this.loadBackups();
  }

  loadProducts(background = false) {
    if (!background) this.loadingProducts = true;
    this.productService.getProducts({ limit: 100 }).subscribe({
      next: res => { 
        this.products = res.products || []; 
        this.loadingProducts = false; 
        this.cdr.detectChanges();
      },
      error: () => { this.loadingProducts = false; }
    });
  }

  loadOrders(background = false) {
    if (!background) this.loadingOrders = true;
    this.orderService.getAllOrders().subscribe({
      next: (orders: any[]) => {
        this.orders = orders;
        this.filterOrders();
        this.pendingOrders = orders.filter(o => o.status?.toLowerCase() === 'pending').length;
        this.loadingOrders = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loadingOrders = false; }
    });

    this.authService.getStats().subscribe({
      next: (stats: any) => {
        this.totalRevenue = stats.totalRevenue;
        this.topProductsStats = stats.topProducts;
        this.revenueBars = stats.revenueByMonth.map((b: any, i: number) => ({
          lbl: b.label,
          val: b.value,
          pct: 0,
          active: i === 11
        }));
        const maxVal = Math.max(...this.revenueBars.map(b => b.val), 1);
        this.revenueBars.forEach(b => b.pct = Math.round((b.val / maxVal) * 90) + 8);
        
        // Donut: sales by category
        const colors = ['#6366f1', '#a855f7', '#f59e0b', '#10b981', '#ef4444'];
        const circumference = this.donutTotal;
        let cumOffset = 0;
        this.donutSlices = stats.categorySales.map((s: any, i: number) => {
          const pct = (s.value / stats.totalRevenue) * 100;
          const dash = (pct / 100) * circumference;
          const offset = circumference - cumOffset;
          cumOffset += dash;
          return { label: s.label, color: colors[i % colors.length], pct, dash, offset };
        });
        
        this.cdr.detectChanges();
      }
    });
  }

  computeCharts(orders: any[]) {
    // ── Revenue bars: last 8 months ──
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const bars: { lbl: string; val: number; pct: number; active: boolean }[] = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const lbl = months[d.getMonth()].slice(0, 3) + ' ' + String(d.getFullYear()).slice(2);
      const val = orders.filter(o => {
        const c = new Date(o.createdAt);
        return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth();
      }).reduce((s, o) => s + (o.totalPrice || 0), 0);
      bars.push({ lbl, val, pct: 0, active: i === 0 });
    }
    // Add demo data if no real data
    if (bars.every(b => b.val === 0)) {
      const demo = [12000, 18000, 15000, 22000, 19000, 28000, 25000, 32000];
      bars.forEach((b, i) => b.val = demo[i]);
    }
    const maxVal = Math.max(...bars.map(b => b.val), 1);
    bars.forEach(b => b.pct = Math.round((b.val / maxVal) * 90) + 8);
    this.revenueBars = bars;

    // ── Donut: sales by category ──
    const colors = ['#6366f1', '#a855f7', '#f59e0b', '#10b981', '#ef4444'];
    const catMap: Record<string, number> = {};
    orders.forEach(o => (o.orderItems || []).forEach((it: any) => {
      catMap[it.category || 'Other'] = (catMap[it.category || 'Other'] || 0) + (it.price * it.qty);
    }));
    let catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (catEntries.length === 0) {
      catEntries = [['Smartphones', 35], ['Laptops', 25], ['Audio', 20], ['Cameras', 12], ['Other', 8]];
    }
    const total = catEntries.reduce((s, [, v]) => s + v, 0) || 1;
    const circumference = this.donutTotal;
    let cumOffset = 0;
    this.donutSlices = catEntries.map(([label, val], i) => {
      const pct = (val / total) * 100;
      const dash = (pct / 100) * circumference;
      const offset = circumference - cumOffset;
      cumOffset += dash;
      return { label, color: colors[i % colors.length], pct, dash, offset };
    });
  }

  loadCategories(background = false) {
    if (!background) this.loadingCats = true;
    this.categoryService.getAll().subscribe({
      next: (cats) => { 
        this.categories = cats; 
        this.loadingCats = false; 
        this.cdr.detectChanges();
      },
      error: () => { this.loadingCats = false; }
    });
  }

  loadUsers() {
    this.loadingUsers = true;
    this.authService.getAllUsers().subscribe({
      next: (users: any[]) => { this.users = users; this.loadingUsers = false; },
      error: () => this.loadingUsers = false
    });
  }

  openCatForm() {
    this.editingCat = null;
    this.catImagePreview = null;
    this.uploadedCatImageUrl = null;
    this.catForm.reset({ icon: '📦', image: '', color: '#0071e3', description: '', parentCategory: '' });
    this.showCatForm = true;
  }

  editCat(cat: any) {
    this.editingCat = cat;
    this.catImagePreview = cat.image || null;
    this.uploadedCatImageUrl = cat.image || null;
    this.catForm.patchValue({ name: cat.name, icon: cat.icon, image: cat.image || '', color: cat.color, description: cat.description, parentCategory: cat.parentCategory || '' });
    this.showCatForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveCat() {
    if (this.catForm.invalid) return;
    this.savingCat = true;
    const data = { ...this.catForm.value };
    if (!data.parentCategory) data.parentCategory = null;
    const obs = this.editingCat
      ? this.categoryService.update(this.editingCat._id, data)
      : this.categoryService.create(data);
    obs.subscribe({
      next: (cat: any) => {
        this.snackBar.open(this.editingCat ? '✅ Category updated!' : '✅ Category added!', '✓', { duration: 2500, panelClass: 'success-snack' });
        this.savingCat = false;
        
        // Immediate UI Update
        if (this.editingCat) {
          const index = this.categories.findIndex(c => c._id === cat._id);
          if (index !== -1) {
            this.categories[index] = { ...this.categories[index], ...cat };
            this.categories = [...this.categories];
          }
        } else {
          this.categories = [...this.categories, cat];
        }

        this.cancelCatForm();
        this.cdr.detectChanges();
        // Background sync
        this.loadCategories(true);
      },
      error: (err: any) => {
        this.savingCat = false;
        this.snackBar.open(err.error?.message || 'Failed to save category', 'Close', { duration: 3000 });
      }
    });
  }

  deleteCat(id: string) {
    if (!confirm('Delete this category?')) return;
    this.categoryService.delete(id).subscribe({
      next: () => {
        this.snackBar.open('🗑️ Category deleted', '✓', { duration: 2000 });
        
        // Immediate UI removal
        this.categories = this.categories.filter(c => c._id !== id);
        this.cdr.detectChanges();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Delete failed', 'Close', { duration: 3000 })
    });
  }

  cancelCatForm() {
    this.showCatForm = false;
    this.editingCat = null;
    this.catImagePreview = null;
    this.uploadedCatImageUrl = null;
    this.catForm.reset({ icon: '📦', image: '', color: '#0071e3', parentCategory: '' });
  }

  filterOrders() {
    this.filteredOrders = this.orderFilter
      ? this.orders.filter(o => o.status?.toLowerCase() === this.orderFilter.toLowerCase())
      : [...this.orders];
  }

  updateUserRole(userId: string, role: string) {
    this.authService.updateUserRole(userId, role).subscribe({
      next: () => {
        this.snackBar.open('User role updated to ' + role, '✓', { duration: 2000, panelClass: 'success-snack' });
        this.loadUsers();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Update failed', 'Close', { duration: 3000 })
    });
  }

  deleteUser(userId: string) {
    if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
    this.authService.deleteUser(userId).subscribe({
      next: () => {
        this.snackBar.open('User deleted successfully', '✓', { duration: 2000, panelClass: 'success-snack' });
        this.loadUsers();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Delete failed', 'Close', { duration: 3000 })
    });
  }

  toggleBlockUser(user: any) {
    const action = user.isBlocked ? 'unblock' : 'block';
    if (!confirm('Are you sure you want to ' + action + ' this user?')) return;
    this.authService.blockUser(user._id).subscribe({
      next: (res: any) => {
        this.snackBar.open(res.message, '✓', { duration: 2000, panelClass: 'success-snack' });
        this.loadUsers();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Failed to ' + action + ' user', 'Close', { duration: 3000 })
    });
  }

  openAddForm() {
    this.editingProduct = null;
    this.imagePreview = null;
    this.uploadedImageUrl = null;
    this.productForm.reset({ price: 0, originalPrice: 0, stock: 0, featured: false });
    this.showForm = true;
  }

  editProduct(product: Product) {
    this.editingProduct = product;
    this.imagePreview = product.images?.[0] || null;
    this.uploadedImageUrl = product.images?.[0] || null;
    this.productForm.patchValue({
      name: product.name, brand: product.brand, category: product.category,
      description: product.description, price: product.price,
      originalPrice: product.originalPrice, stock: product.stock,
      badge: product.badge || '', imageUrl: product.images?.[0] || '',
      featured: product.featured,
      warranty: (product as any).warranty || 'No Warranty',
      deliveryType: (product as any).deliveryType || 'Free Delivery'
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveProduct() {
    if (this.productForm.invalid) return;
    this.saving = true;
    const val = this.productForm.value;
    const data: any = {
      name: val.name, brand: val.brand, category: val.category,
      description: val.description, price: +val.price,
      originalPrice: +val.originalPrice || +val.price,
      stock: +val.stock, badge: val.badge, featured: val.featured,
      images: val.imageUrl ? [val.imageUrl] : ['https://via.placeholder.com/400x300/f5f5f7/0071e3?text=Product'],
      warranty: val.warranty || 'No Warranty',
      deliveryType: val.deliveryType || 'Free Delivery'
    };
    const obs = this.editingProduct
      ? this.productService.updateProduct(this.editingProduct._id, data)
      : this.productService.createProduct(data);

    obs.subscribe({
      next: (product: Product) => {
        this.snackBar.open(this.editingProduct ? '✅ Product updated!' : '✅ Product added!', '✓', { duration: 2500, panelClass: 'success-snack' });
        this.saving = false; 
        
        // Immediate UI Update
        if (this.editingProduct) {
          const index = this.products.findIndex(p => p._id === product._id);
          if (index !== -1) {
            this.products[index] = { ...this.products[index], ...product };
            this.products = [...this.products]; // Force change detection
          }
        } else {
          // Add to start of list
          this.products = [product, ...this.products];
        }

        this.cancelForm(); 
        this.cdr.detectChanges();
        // Background reload to ensure sync with server
        this.loadProducts(true);
      },
      error: (err) => {
        this.saving = false;
        this.snackBar.open(err.error?.message || 'Failed to save product', 'Close', { duration: 3000 });
      }
    });
  }

  cancelForm() {
    this.showForm = false;
    this.editingProduct = null;
    this.productForm.reset();
    this.imagePreview = null;
    this.uploadedImageUrl = null;
  }

  deleteProduct(id: string) {
    if (!confirm('Delete this product?')) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.snackBar.open('Product deleted', '✓', { duration: 2000 });
        
        // Immediate UI removal
        this.products = this.products.filter(p => p._id !== id);
        
        this.cdr.detectChanges();
      },
      error: (err) => this.snackBar.open(err.error?.message || 'Delete failed', 'Close', { duration: 3000 })
    });
  }

  updateOrderStatus(orderId: string, status: string) {
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      next: () => {
        this.snackBar.open('Order updated to "' + status + '"', '✓', { duration: 2000, panelClass: 'success-snack' });
        
        // Immediate UI Update
        const index = this.orders.findIndex(o => o._id === orderId);
        if (index !== -1) {
          const updatedOrder = { ...this.orders[index], status: status };
          this.orders[index] = updatedOrder;
          this.filterOrders(); // Keep filtered list in sync
          this.pendingOrders = this.orders.filter(o => o.status?.toLowerCase() === 'pending').length;
        }
        
        this.cdr.detectChanges();
        // Silent background sync for totals/charts
        this.loadOrders(true);
      },
      error: (err) => this.snackBar.open(err.error?.message || 'Update failed', 'Close', { duration: 3000 })
    });
  }

  onFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.uploadImage(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file && file.type.startsWith('image/')) this.uploadImage(file);
  }

  uploadImage(file: File) {
    if (this.imagePreview && this.imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(this.imagePreview);
    }
    this.imagePreview = URL.createObjectURL(file);
    this.uploadingImg = true;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 800;
        let w = img.width, h = img.height;
        if (w > MAX || h > MAX) {
          if (w > h) { h = Math.round(h * MAX / w); w = MAX; }
          else { w = Math.round(w * MAX / h); h = MAX; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        
        // Final background update
        this.uploadedImageUrl = compressed;
        this.productForm.patchValue({ imageUrl: compressed });
        this.uploadingImg = false;
        this.cdr.detectChanges();
      };
      img.onerror = () => { 
        this.uploadingImg = false; 
        this.imagePreview = null;
        this.snackBar.open('Invalid image file', 'Close', { duration: 3000 }); 
        this.cdr.detectChanges();
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => { 
      this.uploadingImg = false; 
      this.imagePreview = null;
      this.snackBar.open('Failed to read image', 'Close', { duration: 3000 }); 
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    if (this.imagePreview && this.imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(this.imagePreview);
    }
    this.imagePreview = null;
    this.uploadedImageUrl = null;
    this.productForm.patchValue({ imageUrl: '' });
  }

  onImgError(e: any) {
    e.target.src = 'https://via.placeholder.com/400x300/1a1a2e/6366f1?text=Image';
  }

  // ─── REPORT EXPORTS ──────────────────────────────────────────────────────────
  downloadingSales = false;
  downloadingProducts = false;

  loadBackups() {
    if (this.backups.length === 0) this.loadingBackups = true;
    this.authService.getBackups().subscribe({
      next: (b) => { this.backups = b; this.loadingBackups = false; this.cdr.detectChanges(); },
      error: () => this.loadingBackups = false
    });
  }

  createBackup() {
    this.creatingBackup = true;
    this.authService.createBackup().subscribe({
      next: (blob) => {
        this.triggerDownload(blob, `Full_Backup_${new Date().toISOString().split('T')[0]}.json`);
        this.creatingBackup = false;
        this.loadBackups();
        this.snackBar.open('✅ System backup created!', '✓', { duration: 3000 });
        this.cdr.detectChanges();
      },
      error: async (err) => {
        this.creatingBackup = false;
        let msg = 'Failed to create backup';
        if (err.error instanceof Blob) {
          try {
            const text = await err.error.text();
            const json = JSON.parse(text);
            msg = json.message || msg;
          } catch (e) {}
        } else if (err.message) {
          msg = err.message;
        }
        this.snackBar.open('❌ ' + msg, 'Close', { duration: 5000 });
        this.cdr.detectChanges();
      }
    });
  }

  downloadBackup(backup: any) {
    this.authService.downloadBackupById(backup._id).subscribe({
      next: (blob) => this.triggerDownload(blob, backup.filename),
      error: () => this.snackBar.open('Failed to download backup', 'Close', { duration: 3000 })
    });
  }

  downloadSalesReport() {
    this.downloadingSales = true;
    this.authService.downloadReport('sales').subscribe({
      next: (blob: Blob) => {
        this.triggerDownload(blob, `Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
        this.downloadingSales = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.snackBar.open('Failed to download sales report', 'Close', { duration: 3000 });
        this.downloadingSales = false;
        this.cdr.detectChanges();
      }
    });
  }

  downloadProductReport() {
    this.downloadingProducts = true;
    this.authService.downloadReport('products').subscribe({
      next: (blob: Blob) => {
        this.triggerDownload(blob, `Product_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
        this.downloadingProducts = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.snackBar.open('Failed to download product report', 'Close', { duration: 3000 });
        this.downloadingProducts = false;
        this.cdr.detectChanges();
      }
    });
  }

  private triggerDownload(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  }

  onCatFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.uploadCatImage(file);
  }

  onCatDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file && file.type.startsWith('image/')) this.uploadCatImage(file);
  }

  uploadCatImage(file: File) {
    if (this.catImagePreview && this.catImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(this.catImagePreview);
    }
    this.catImagePreview = URL.createObjectURL(file);
    this.uploadingCatImg = true;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 400;
        let w = img.width, h = img.height;
        if (w > MAX || h > MAX) {
          if (w > h) { h = Math.round(h * MAX / w); w = MAX; }
          else { w = Math.round(w * MAX / h); h = MAX; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        
        this.uploadedCatImageUrl = compressed;
        this.catForm.patchValue({ image: compressed });
        this.uploadingCatImg = false;
        this.cdr.detectChanges();
      };
      img.onerror = () => { 
        this.uploadingCatImg = false; 
        this.catImagePreview = null;
        this.snackBar.open('Invalid image file', 'Close', { duration: 3000 }); 
        this.cdr.detectChanges();
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeCatImage() {
    if (this.catImagePreview && this.catImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(this.catImagePreview);
    }
    this.catImagePreview = null;
    this.uploadedCatImageUrl = null;
    this.catForm.patchValue({ image: '' });
  }
}
