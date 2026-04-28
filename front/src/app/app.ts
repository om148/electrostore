import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host { display: block; background: var(--bg-dark); }
    .main-content { 
      min-height: 100vh;
      padding-top: 100px; /* Space for the floating island navbar */
    }
  `]
})
export class App {
  title = 'ElectroStore';
}
