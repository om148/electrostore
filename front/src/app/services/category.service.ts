import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

const BASE = `${environment.apiUrl}/categories`;

@Injectable({ providedIn: 'root' })
export class CategoryService {
    constructor(private http: HttpClient) { }

    private getHeaders() {
        const user = JSON.parse(localStorage.getItem('electrostore_user') || '{}');
        return new HttpHeaders({
            'Authorization': `Bearer ${user.token || ''}`
        });
    }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(BASE);
    }

    create(data: any): Observable<any> {
        return this.http.post<any>(BASE, data, { headers: this.getHeaders() });
    }

    update(id: string, data: any): Observable<any> {
        return this.http.put<any>(`${BASE}/${id}`, data, { headers: this.getHeaders() });
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${BASE}/${id}`, { headers: this.getHeaders() });
    }
}
