import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Order } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
    private apiUrl = `${environment.apiUrl}/orders`;

    constructor(private http: HttpClient) { }

    private getHeaders() {
        const user = JSON.parse(localStorage.getItem('electrostore_user') || '{}');
        return new HttpHeaders({
            'Authorization': `Bearer ${user.token || ''}`
        });
    }

    createOrder(orderData: any): Observable<Order> {
        return this.http.post<Order>(this.apiUrl, orderData, { headers: this.getHeaders() });
    }

    getMyOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.apiUrl}/my`, { headers: this.getHeaders() });
    }

    getAllOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(this.apiUrl, { headers: this.getHeaders() });
    }

    getOrder(id: string): Observable<Order> {
        return this.http.get<Order>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
    }

    updateOrderStatus(id: string, status: string): Observable<Order> {
        return this.http.put<Order>(`${this.apiUrl}/${id}/status`, { status }, { headers: this.getHeaders() });
    }

    cancelOrder(id: string): Observable<Order> {
        return this.http.put<Order>(`${this.apiUrl}/${id}/cancel`, {}, { headers: this.getHeaders() });
    }

    checkPurchase(productId: string): Observable<{ purchased: boolean }> {
        return this.http.get<{ purchased: boolean }>(`${this.apiUrl}/verify-purchase/${productId}`, { headers: this.getHeaders() });
    }
}
