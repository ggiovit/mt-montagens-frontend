import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, map } from 'rxjs';

export type Role = 'admin' | 'employee';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginData {
  token: string;
  user: User;
}

const TOKEN_KEY = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api-pi-10xy.onrender.com/api/auth';

  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => !!this.user());
  readonly isAdmin = computed(() => this.user()?.role === 'admin');
  readonly isEmployee = computed(() => this.user()?.role === 'employee');

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(credentials: LoginRequest): Observable<ApiResponse<LoginData>> {
    return this.http
      .post<ApiResponse<LoginData>>(`${this.baseUrl}/login`, credentials)
      .pipe(
        tap((res) => {
          localStorage.setItem(TOKEN_KEY, res.data.token);
          console.log('Token armazenado:', res.data.token);
          this.user.set(res.data.user);
        })
      );
  }

  /** Útil no F5: valida se o token salvo ainda é válido. */
  me(): Observable<ApiResponse<User>> {
    return this.http
      .get<ApiResponse<User>>(`${this.baseUrl}/me`)
      .pipe(tap((res) => this.user.set(res.data)));
  }

  /** Restaura a sessão ao iniciar o app. Retorna true se válida. */
  restoreSession(): Observable<boolean> {
    if (!this.token) return of(false);
    return this.me().pipe(
      map(() => true),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
  }
}
