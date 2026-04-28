import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-order-confirmation',
    standalone: true,
    imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
    template: `
    <div class="confirm-page">
      <div class="confirm-card">
        <div class="icon-wrap">
          <mat-icon class="success-icon">check_circle</mat-icon>
        </div>
        <h1 class="title">Order Placed Successfully!</h1>
        <p class="subtitle">Thank you for your purchase. We've received your order and will begin processing it right away.</p>
        
        <div class="order-details" *ngIf="orderId">
          <div class="detail-row">
            <span class="lbl">Order ID:</span>
            <span class="val mono">#{{orderId}}</span>
          </div>
          <div class="detail-row">
            <span class="lbl">Estimated Delivery:</span>
            <span class="val green">3 - 5 Business Days</span>
          </div>
        </div>

        <div class="action-btns">
          <a mat-raised-button routerLink="/profile" class="view-btn">View My Orders</a>
          <a mat-button routerLink="/products" class="shop-btn">Continue Shopping</a>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .confirm-page { 
      min-height: calc(100vh - 70px); 
      background: var(--bg-dark); 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      padding: 40px 20px; 
    }
    .confirm-card { 
      background: var(--surface-dark); 
      border: 1px solid var(--border-color); 
      border-radius: 24px; 
      padding: 48px 40px; 
      max-width: 500px; 
      width: 100%; 
      text-align: center; 
      box-shadow: 0 20px 60px rgba(0,0,0,0.5);
      animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .icon-wrap { 
      width: 80px; height: 80px; 
      border-radius: 50%; 
      background: rgba(0, 240, 255, 0.1); 
      display: flex; align-items: center; justify-content: center; 
      margin: 0 auto 24px; 
      box-shadow: var(--glow-cyan);
    }
    .success-icon { 
      font-size: 48px !important; 
      width: 48px; height: 48px; 
      color: var(--neon-cyan); 
      text-shadow: var(--glow-cyan);
    }
    .title { color: var(--text-main); font-size: 1.8rem; font-weight: 800; margin-bottom: 12px; text-shadow: 0 0 10px rgba(255,255,255,0.1); }
    .subtitle { color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 32px; }
    
    .order-details {
      background: rgba(0,0,0,0.3);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 32px;
      text-align: left;
    }
    .detail-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 0;
    }
    .detail-row:not(:last-child) { border-bottom: 1px solid var(--border-color); }
    .lbl { color: var(--text-muted); font-size: 0.9rem; }
    .val { color: var(--text-main); font-weight: 700; font-size: 0.95rem; }
    .val.mono { font-family: monospace; font-size: 1.1rem; letter-spacing: 1px; color: var(--neon-pink); text-shadow: var(--glow-pink); }
    .val.green { color: #4ade80; text-shadow: 0 0 5px rgba(74,222,128,0.4); }

    .action-btns { display: flex; flex-direction: column; gap: 16px; }
    .view-btn { 
      background: var(--neon-purple) !important; 
      color: white !important; 
      border-radius: 12px !important; 
      padding: 12px !important; 
      font-size: 1rem !important; 
      font-weight: 800 !important;
      box-shadow: var(--glow-purple) !important;
      transition: all 0.2s !important;
    }
    .view-btn:hover { background: #b050f7 !important; box-shadow: 0 0 25px rgba(168, 85, 247, 0.8) !important; }
    .shop-btn {
      color: var(--text-muted) !important;
      border-radius: 12px !important;
      padding: 12px !important;
      transition: color 0.2s !important;
    }
    .shop-btn:hover { color: var(--neon-cyan) !important; text-shadow: var(--glow-cyan); }
  `]
})
export class OrderConfirmationComponent implements OnInit {
    orderId: string | null = null;

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.orderId = params['orderId'] || null;
        });
    }
}
