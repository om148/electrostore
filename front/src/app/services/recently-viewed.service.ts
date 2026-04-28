import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RecentlyViewedService {
  private maxItems = 10;
  private recentProductsSubject = new BehaviorSubject<string[]>([]);
  recentProducts$ = this.recentProductsSubject.asObservable();

  constructor() {
    // Initialize with current user's data on service creation
    this.recentProductsSubject.next(this.getRecentFromStorage());
  }

  /** Returns a user-specific localStorage key. Falls back to guest key if not logged in. */
  private getKey(): string {
    try {
      const stored = localStorage.getItem('electrostore_user');
      if (stored) {
        const user = JSON.parse(stored);
        const id = user?._id || user?.id;
        if (id) return `electrostore_recent_views_${id}`;
      }
    } catch {}
    return 'electrostore_recent_views_guest';
  }

  private getRecentFromStorage(): string[] {
    try {
      const data = localStorage.getItem(this.getKey());
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  addProduct(productId: string) {
    let recent = this.getRecentFromStorage();

    // Move to top if already exists
    recent = recent.filter(id => id !== productId);
    recent.unshift(productId);

    // Limit to maxItems
    if (recent.length > this.maxItems) {
      recent = recent.slice(0, this.maxItems);
    }

    localStorage.setItem(this.getKey(), JSON.stringify(recent));
    this.recentProductsSubject.next(recent);
  }

  getRecentProducts(): string[] {
    return this.getRecentFromStorage();
  }

  clearRecentProducts() {
    localStorage.removeItem(this.getKey());
    this.recentProductsSubject.next([]);
  }

  /** Call this when a user logs in to refresh the subject with their data */
  refreshForUser() {
    this.recentProductsSubject.next(this.getRecentFromStorage());
  }
}
