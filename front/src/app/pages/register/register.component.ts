import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="auth-wrapper" (mousemove)="onMouseMove($event)" [style.--x.px]="mouseX" [style.--y.px]="mouseY">
      <!-- Interactive Dot Grid -->
      <div class="dot-grid"></div>

      <!-- Floating Shapes -->
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>

      <div class="auth-card" [style.transform]="cardTransform">
        <div class="card-header slide-up" style="--delay: 0.1s">
          <div class="avatar-circle">
            <mat-icon>person_add</mat-icon>
          </div>
        </div>

        <div class="error-msg slide-up" *ngIf="errorMsg" style="--delay: 0.2s">
          <mat-icon>error_outline</mat-icon> {{ errorMsg }}
        </div>

        <form [formGroup]="form" (ngSubmit)="register()" class="auth-form">
          <div class="form-grid">
            <div class="field-wrap slide-up" style="--delay: 0.3s">
              <div class="input-row" [class.focused]="activeField === 'name'">
                <mat-icon>person</mat-icon>
                <input formControlName="name" placeholder="Full Name" (focus)="activeField = 'name'" (blur)="activeField = ''" />
              </div>
            </div>

            <div class="field-wrap slide-up" style="--delay: 0.4s">
              <div class="input-row" [class.focused]="activeField === 'email'">
                <mat-icon>email</mat-icon>
                <input formControlName="email" type="email" placeholder="Email ID" (focus)="activeField = 'email'" (blur)="activeField = ''" />
              </div>
            </div>

            <div class="field-wrap slide-up" style="--delay: 0.5s">
              <div class="input-row" [class.focused]="activeField === 'password'">
                <mat-icon>lock</mat-icon>
                <input formControlName="password" [type]="showPwd ? 'text' : 'password'" placeholder="Password" (focus)="activeField = 'password'" (blur)="activeField = ''" />
                <button type="button" class="eye-toggle" (click)="showPwd = !showPwd">
                  <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
            </div>

            <div class="field-wrap slide-up" style="--delay: 0.6s">
              <div class="input-row" [class.focused]="activeField === 'phone'">
                <mat-icon>phone</mat-icon>
                <input formControlName="phone" type="tel" placeholder="Phone Number" (focus)="activeField = 'phone'" (blur)="activeField = ''" maxlength="10" />
              </div>
            </div>
          </div>

          <div class="section-title slide-up" style="--delay: 0.7s">Shipping Details</div>

          <div class="field-wrap slide-up" style="--delay: 0.8s">
            <div class="input-row" [class.focused]="activeField === 'street'">
              <mat-icon>home</mat-icon>
              <input formControlName="street" placeholder="Street Address" (focus)="activeField = 'street'" (blur)="activeField = ''" />
            </div>
          </div>

          <div class="form-grid">
            <div class="field-wrap slide-up" style="--delay: 0.9s">
              <div class="input-row" [class.focused]="activeField === 'city'">
                <mat-icon>location_city</mat-icon>
                <input formControlName="city" placeholder="City" (focus)="activeField = 'city'" (blur)="activeField = ''" />
              </div>
            </div>

            <div class="field-wrap slide-up" style="--delay: 1.0s">
              <div class="input-row" [class.focused]="activeField === 'state'">
                <mat-icon>map</mat-icon>
                <input formControlName="state" placeholder="State" (focus)="activeField = 'state'" (blur)="activeField = ''" />
              </div>
            </div>
          </div>

          <div class="field-wrap slide-up" style="--delay: 1.1s">
            <div class="input-row" [class.focused]="activeField === 'pincode'">
              <mat-icon>pin</mat-icon>
              <input formControlName="pincode" type="tel" placeholder="Pincode" (focus)="activeField = 'pincode'" (blur)="activeField = ''" maxlength="6" />
            </div>
          </div>

          <button type="submit" class="register-btn slide-up" [disabled]="form.invalid || loading" style="--delay: 1.2s">
            <span *ngIf="!loading">REGISTER</span>
            <div *ngIf="loading" class="spinner"></div>
          </button>
        </form>

        <div class="card-footer slide-up" style="--delay: 1.3s">
          <p>Already have an account? <a routerLink="/login">Sign In →</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      background: radial-gradient(1000px circle at var(--x) var(--y), rgba(74, 29, 46, 0.7), #0a0a12 100%);
      display: flex; align-items: center; justify-content: center;
      padding: 60px 24px; position: relative; overflow: hidden;
      font-family: 'Poppins', sans-serif;
    }
    .auth-wrapper::before {
      content: ''; position: absolute; inset: 0;
      background: radial-gradient(circle at 20% 30%, #4a1d2e 0%, transparent 60%),
                  radial-gradient(circle at 80% 70%, #2e3a5a 0%, transparent 60%);
      opacity: 0.4;
      z-index: -2;
    }

    .dot-grid {
      position: absolute; inset: 0;
      background-image: radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px);
      background-size: 30px 30px;
      -webkit-mask-image: radial-gradient(300px circle at var(--x) var(--y), black 20%, transparent 100%);
      mask-image: radial-gradient(300px circle at var(--x) var(--y), black 20%, transparent 100%);
      z-index: -1;
      opacity: 0.6;
    }

    .blob {
      position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.3;
      animation: float 20s infinite alternate cubic-bezier(0.45, 0, 0.55, 1);
      z-index: 0;
    }
    .blob-1 { width: 400px; height: 400px; background: #ff003c; top: -100px; left: -100px; animation-duration: 25s; }
    .blob-2 { width: 500px; height: 500px; background: #b026ff; bottom: -150px; right: -150px; animation-duration: 30s; animation-delay: -5s; }
    .blob-3 { width: 300px; height: 300px; background: #00f0ff; top: 40%; left: 60%; animation-duration: 22s; animation-delay: -10s; }

    @keyframes float {
      0% { transform: translate(0, 0) scale(1) rotate(0deg); }
      33% { transform: translate(30px, 50px) scale(1.1) rotate(120deg); }
      66% { transform: translate(-20px, 20px) scale(0.9) rotate(240deg); }
      100% { transform: translate(0, 0) scale(1) rotate(360deg); }
    }

    .auth-card {
      width: 100%; max-width: 600px;
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(50px) saturate(120%);
      -webkit-backdrop-filter: blur(50px) saturate(120%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 40px;
      padding: 48px 40px;
      box-shadow: 0 40px 80px rgba(0, 0, 0, 0.4);
      animation: cardIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
      position: relative; z-index: 1;
      transform-style: preserve-3d;
      transition: transform 0.1s ease-out;
    }
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(30px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .card-header { display: flex; justify-content: center; margin-bottom: 32px; }
    .avatar-circle {
      width: 80px; height: 80px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .avatar-circle mat-icon { font-size: 40px; width: 40px; height: 40px; color: rgba(255,255,255,0.15); }

    .error-msg {
      background: rgba(255, 0, 80, 0.1); border-radius: 12px;
      padding: 10px 16px; color: #ff4d7d; font-size: 0.85rem;
      display: flex; align-items: center; gap: 8px; margin-bottom: 24px;
      border: 1px solid rgba(255, 0, 80, 0.2);
    }

    .auth-form { display: flex; flex-direction: column; gap: 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    
    .section-title {
      font-size: 0.75rem; font-weight: 700; color: rgba(255, 255, 255, 0.3);
      text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid rgba(255,255,255,0.05);
      padding-bottom: 8px; margin-top: 8px;
    }

    .field-wrap { display: flex; flex-direction: column; gap: 4px; }
    
    .input-row {
      display: flex; align-items: center; gap: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      padding: 10px 0; transition: all 0.3s;
    }
    .input-row.focused { border-bottom-color: #00f0ff; box-shadow: 0 10px 10px -10px rgba(0, 240, 255, 0.5); }
    .input-row mat-icon { font-size: 18px; width: 18px; height: 18px; color: #fff; opacity: 0.6; transition: all 0.3s; }
    .input-row.focused mat-icon { opacity: 1; color: #00f0ff; filter: drop-shadow(0 0 5px rgba(0, 240, 255, 0.8)); transform: scale(1.1); }
    
    .input-row input {
      flex: 1; background: transparent; border: none; outline: none;
      color: #fff; font-size: 0.9rem; font-family: inherit;
    }
    .input-row input:-webkit-autofill,
    .input-row input:-webkit-autofill:hover, 
    .input-row input:-webkit-autofill:focus {
      -webkit-text-fill-color: #fff;
      -webkit-box-shadow: 0 0 0px 1000px transparent inset;
      transition: background-color 5000s ease-in-out 0s;
    }
    .input-row input::placeholder { color: rgba(255, 255, 255, 0.3); font-weight: 300; }

    .slide-up { animation: slideUp 0.6s both cubic-bezier(0.16, 1, 0.3, 1); animation-delay: var(--delay); }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .eye-toggle { background: none; border: none; padding: 0; cursor: pointer; color: rgba(255,255,255,0.4); }

    .register-btn {
      height: 54px; margin-top: 10px;
      background: linear-gradient(90deg, #4b1228 0%, #3a3b98 100%);
      border: none; border-radius: 27px; color: #fff;
      font-size: 0.9rem; font-weight: 700; letter-spacing: 2px;
      cursor: pointer; transition: all 0.3s ease;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    .register-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 15px 30px rgba(58, 59, 152, 0.4); }
    .register-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .card-footer { margin-top: 28px; text-align: center; }
    .card-footer p { color: rgba(255, 255, 255, 0.4); font-size: 0.85rem; }
    .card-footer a { color: #fff; text-decoration: none; font-weight: 600; margin-left: 4px; }
    .card-footer a:hover { text-decoration: underline; }

    .spinner {
      width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 600px) {
      .form-grid { grid-template-columns: 1fr; }
      .auth-card { padding: 40px 20px; }
    }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  showPwd = false;
  errorMsg = '';
  activeField = '';
  mouseX = 0;
  mouseY = 0;
  cardTransform = 'none';

  perks = [
    { icon: '🚀', title: 'Free Shipping', desc: 'On all orders above ₹999. Fast & reliable delivery.' },
    { icon: '🔒', title: 'Secure Payments', desc: 'Your payment info is always safe and encrypted.' },
    { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free return policy.' },
    { icon: '💬', title: '24/7 Support', desc: 'Our team is always ready to help you.' },
  ];

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private snackBar: MatSnackBar) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern(/^[1-9][0-9]{5}$/)]]
    });
  }

  onMouseMove(e: MouseEvent) {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;

    const x = e.clientX;
    const y = e.clientY;
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    const rotateX = ((y - h / 2) / (h / 2)) * -5; // Max 5deg tilt
    const rotateY = ((x - w / 2) / (w / 2)) * 5;
    
    this.cardTransform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  }

  register() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    const { name, email, password, phone, street, city, state, pincode } = this.form.value;
    const address = { street, city, state, pincode };
    this.authService.register(name, email, password, phone, address).subscribe({
      next: () => {
        this.snackBar.open('🎉 Account created! Please login.', '✓', { duration: 3000, panelClass: 'success-snack' });
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
