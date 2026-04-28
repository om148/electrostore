import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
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
            <mat-icon>person</mat-icon>
          </div>
        </div>

        <div class="error-msg slide-up" *ngIf="errorMsg" style="--delay: 0.2s">
          <mat-icon>error_outline</mat-icon> {{ errorMsg }}
        </div>

        <form [formGroup]="form" (ngSubmit)="login()" class="auth-form">
          <div class="field-wrap slide-up" style="--delay: 0.3s">
            <div class="input-row" [class.focused]="activeField === 'email'">
              <mat-icon>email</mat-icon>
              <input formControlName="email" type="email" placeholder="Email ID" (focus)="activeField = 'email'" (blur)="activeField = ''" />
            </div>
            <span class="field-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              Enter a valid email
            </span>
          </div>

          <div class="field-wrap slide-up" style="--delay: 0.4s">
            <div class="input-row" [class.focused]="activeField === 'password'">
              <mat-icon>lock</mat-icon>
              <input formControlName="password" [type]="showPwd ? 'text' : 'password'" placeholder="Password" (focus)="activeField = 'password'" (blur)="activeField = ''" />
              <button type="button" class="eye-toggle" (click)="showPwd = !showPwd">
                <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
          </div>

          <div class="form-options slide-up" style="--delay: 0.5s">
            <label class="check-container">
              <input type="checkbox" checked>
              <span class="checkmark"></span>
              Remember me
            </label>
          </div>

          <button type="submit" class="login-btn slide-up" [disabled]="form.invalid || loading" style="--delay: 0.6s">
            <span *ngIf="!loading">LOGIN</span>
            <div *ngIf="loading" class="spinner"></div>
          </button>
        </form>

        <div class="card-footer slide-up" style="--delay: 0.7s">
          <p>New here? <a routerLink="/register">Create an account →</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      background: radial-gradient(1000px circle at var(--x) var(--y), rgba(74, 29, 46, 0.7), #0a0a12 100%);
      display: flex; align-items: center; justify-content: center;
      padding: 24px; position: relative; overflow: hidden;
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
      width: 100%; max-width: 420px;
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

    .card-header { display: flex; justify-content: center; margin-bottom: 40px; }
    .avatar-circle {
      width: 100px; height: 100px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .avatar-circle mat-icon { font-size: 56px; width: 56px; height: 56px; color: rgba(255,255,255,0.15); }

    .error-msg {
      background: rgba(255, 0, 80, 0.1); border-radius: 12px;
      padding: 10px 16px; color: #ff4d7d; font-size: 0.85rem;
      display: flex; align-items: center; gap: 8px; margin-bottom: 24px;
      border: 1px solid rgba(255, 0, 80, 0.2);
    }

    .auth-form { display: flex; flex-direction: column; gap: 28px; }
    .field-wrap { display: flex; flex-direction: column; gap: 4px; }
    
    .input-row {
      display: flex; align-items: center; gap: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.3);
      padding: 12px 0; transition: all 0.3s;
    }
    .input-row.focused { border-bottom-color: #00f0ff; box-shadow: 0 10px 10px -10px rgba(0, 240, 255, 0.5); }
    .input-row mat-icon { font-size: 18px; width: 18px; height: 18px; color: #fff; opacity: 0.7; transition: all 0.3s; }
    .input-row.focused mat-icon { opacity: 1; color: #00f0ff; filter: drop-shadow(0 0 5px rgba(0, 240, 255, 0.8)); transform: scale(1.1); }
    
    .input-row input {
      flex: 1; background: transparent; border: none; outline: none;
      color: #fff; font-size: 0.95rem; font-family: inherit;
    }
    .input-row input:-webkit-autofill,
    .input-row input:-webkit-autofill:hover, 
    .input-row input:-webkit-autofill:focus {
      -webkit-text-fill-color: #fff;
      -webkit-box-shadow: 0 0 0px 1000px transparent inset;
      transition: background-color 5000s ease-in-out 0s;
    }
    .input-row input::placeholder { color: rgba(255, 255, 255, 0.4); font-weight: 300; }

    .slide-up { animation: slideUp 0.6s both cubic-bezier(0.16, 1, 0.3, 1); animation-delay: var(--delay); }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .eye-toggle { background: none; border: none; padding: 0; cursor: pointer; color: rgba(255,255,255,0.4); }
    .eye-toggle:hover { color: #fff; }

    .form-options {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 0.8rem; color: rgba(255, 255, 255, 0.5);
    }
    .forgot-link { text-decoration: none; color: inherit; transition: color 0.2s; }
    .forgot-link:hover { color: #fff; }

    /* Custom Checkbox */
    .check-container {
      display: flex; align-items: center; cursor: pointer; gap: 8px; user-select: none;
    }
    .check-container input { display: none; }
    .checkmark {
      width: 14px; height: 14px; border: 1px solid rgba(255,255,255,0.3); border-radius: 3px;
      position: relative; transition: all 0.2s;
    }
    .check-container input:checked ~ .checkmark { background: #fff; border-color: #fff; }
    .checkmark::after {
      content: ''; position: absolute; display: none;
      left: 4px; top: 1px; width: 4px; height: 7px;
      border: solid #000; border-width: 0 2px 2px 0; transform: rotate(45deg);
    }
    .check-container input:checked ~ .checkmark::after { display: block; }

    .login-btn {
      height: 54px; margin-top: 12px;
      background: linear-gradient(90deg, #4b1228 0%, #3a3b98 100%);
      border: none; border-radius: 27px; color: #fff;
      font-size: 0.9rem; font-weight: 700; letter-spacing: 2px;
      cursor: pointer; transition: all 0.3s ease;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    .login-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 15px 30px rgba(58, 59, 152, 0.4); }
    .login-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .card-footer { margin-top: 32px; text-align: center; }
    .card-footer p { color: rgba(255, 255, 255, 0.4); font-size: 0.85rem; }
    .card-footer a { color: #fff; text-decoration: none; font-weight: 600; margin-left: 4px; }
    .card-footer a:hover { text-decoration: underline; }

    .spinner {
      width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 480px) {
      .auth-card { padding: 40px 24px; }
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  showPwd = false;
  errorMsg = '';
  activeField = '';
  mouseX = 0;
  mouseY = 0;
  cardTransform = 'none';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private snackBar: MatSnackBar) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
    if (this.authService.isLoggedIn()) this.router.navigate(['/']);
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


  login() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    const { email, password } = this.form.value;
    this.authService.login(email, password).subscribe({
      next: () => {
        this.snackBar.open('✅ Welcome back!', '✓', { duration: 2500, panelClass: 'success-snack' });
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }
}
