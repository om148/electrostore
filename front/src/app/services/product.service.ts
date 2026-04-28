import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product, ProductResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
    private apiUrl = `${environment.apiUrl}/products`;

    constructor(private http: HttpClient) { }

    private getHeaders() {
        const user = JSON.parse(localStorage.getItem('electrostore_user') || '{}');
        return new HttpHeaders({
            'Authorization': `Bearer ${user.token || ''}`
        });
    }

    getProducts(filters: any = {}): Observable<ProductResponse> {
        let params = new HttpParams();
        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key].toString());
            }
        });
        return this.http.get<ProductResponse>(this.apiUrl, { params });
    }

    getProduct(id: string): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${id}`);
    }

    createProduct(data: any): Observable<Product> {
        return this.http.post<Product>(this.apiUrl, data, { headers: this.getHeaders() });
    }

    updateProduct(id: string, data: any): Observable<Product> {
        return this.http.put<Product>(`${this.apiUrl}/${id}`, data, { headers: this.getHeaders() });
    }

    deleteProduct(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
    }

    addReview(productId: string, rating: number, comment: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${productId}/reviews`, { rating, comment }, { headers: this.getHeaders() });
    }
}
