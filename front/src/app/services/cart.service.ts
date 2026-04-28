import { Injectable } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';
import { CartItem, Product } from '../models/models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CartService {
    private baseCartKey = 'electrostore_cart';
    private cartKey = this.baseCartKey + '_guest';
    private cartSubject = new BehaviorSubject<CartItem[]>([]);
    cart$ = this.cartSubject.asObservable();
    private authSub: Subscription;

    constructor(private authService: AuthService) {
        this.authSub = this.authService.user$.subscribe(user => {
            if (user && user._id) {
                this.cartKey = `${this.baseCartKey}_${user._id}`;
            } else {
                this.cartKey = `${this.baseCartKey}_guest`;
            }
            this.cartSubject.next(this.loadCart());
        });
    }

    private loadCart(): CartItem[] {
        const stored = localStorage.getItem(this.cartKey);
        return stored ? JSON.parse(stored) : [];
    }

    private saveCart(items: CartItem[]) {
        localStorage.setItem(this.cartKey, JSON.stringify(items));
        this.cartSubject.next(items);
    }

    addToCart(product: Product, qty = 1) {
        const items = this.cartSubject.value;
        const index = items.findIndex(i => i.product._id === product._id);
        if (index > -1) {
            items[index].qty = Math.min(items[index].qty + qty, product.stock);
        } else {
            items.push({ product, qty });
        }
        this.saveCart([...items]);
    }

    removeFromCart(productId: string) {
        this.saveCart(this.cartSubject.value.filter(i => i.product._id !== productId));
    }

    updateQty(productId: string, qty: number) {
        const items = this.cartSubject.value.map(i =>
            i.product._id === productId ? { ...i, qty: Math.max(1, qty) } : i
        );
        this.saveCart(items);
    }

    clearCart() {
        this.saveCart([]);
    }

    getItems(): CartItem[] {
        return this.cartSubject.value;
    }

    getCount(): number {
        return this.cartSubject.value.reduce((acc, i) => acc + i.qty, 0);
    }

    getTotal(): number {
        return this.cartSubject.value.reduce((acc, i) => acc + i.product.price * i.qty, 0);
    }
}
