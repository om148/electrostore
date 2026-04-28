import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private userSubject = new BehaviorSubject<User | null>(this.getStoredUser());
    user$ = this.userSubject.asObservable();

    constructor(private http: HttpClient) { }

    private getStoredUser(): User | null {
        const stored = localStorage.getItem('electrostore_user');
        return stored ? JSON.parse(stored) : null;
    }

    register(name: string, email: string, password: string, phone?: string, address?: { street?: string; city?: string; state?: string; pincode?: string }): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/register`, { name, email, password, phone, address });
    }

    login(email: string, password: string): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/login`, { email, password }).pipe(
            tap(user => { localStorage.setItem('electrostore_user', JSON.stringify(user)); this.userSubject.next(user); })
        );
    }

    logout() {
        localStorage.removeItem('electrostore_user');
        this.userSubject.next(null);
    }

    getProfile(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/profile`, { headers: this.getHeaders() });
    }

    updateProfile(data: any): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/profile`, data).pipe(
            tap(user => {
                localStorage.setItem('electrostore_user', JSON.stringify(user));
                this.userSubject.next(user);
            })
        );
    }

    updatePassword(data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/password`, data);
    }

    getToken(): string | null {
        return this.userSubject.value?.token || null;
    }

    isLoggedIn(): boolean {
        return !!this.userSubject.value;
    }

    isAdmin(): boolean {
        return this.userSubject.value?.role === 'admin';
    }

    getCurrentUser(): User | null {
        return this.userSubject.value;
    }

    private getHeaders() {
        const user = JSON.parse(localStorage.getItem('electrostore_user') || '{}');
        return new HttpHeaders({
            'Authorization': `Bearer ${user.token || ''}`
        });
    }

    // Admin Methods
    getAllUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/users`, { headers: this.getHeaders() });
    }

    updateUserRole(userId: string, role: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/users/${userId}/role`, { role }, { headers: this.getHeaders() });
    }

    deleteUser(userId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/users/${userId}`, { headers: this.getHeaders() });
    }

    blockUser(userId: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/users/${userId}/block`, {}, { headers: this.getHeaders() });
    }

    updateUserStatus(userId: string, data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/users/${userId}/status`, data, { headers: this.getHeaders() });
    }

    downloadReport(type: 'sales' | 'products'): Observable<Blob> {
        const reportsUrl = `${environment.apiUrl}/reports/${type}`;
        return this.http.get(reportsUrl, {
            headers: this.getHeaders(),
            responseType: 'blob'
        });
    }

    getStats(): Observable<any> {
        return this.http.get(`${environment.apiUrl}/reports/stats`, { headers: this.getHeaders() });
    }

    createBackup(): Observable<Blob> {
        return this.http.post(`${environment.apiUrl}/reports/backup`, {}, { 
            headers: this.getHeaders(),
            responseType: 'blob' 
        });
    }

    getBackups(): Observable<any[]> {
        return this.http.get<any[]>(`${environment.apiUrl}/reports/backups`, { headers: this.getHeaders() });
    }

    downloadBackupById(id: string): Observable<Blob> {
        return this.http.get(`${environment.apiUrl}/reports/backups/${id}`, { 
            headers: this.getHeaders(),
            responseType: 'blob' 
        });
    }
}
