import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private roleSubject = new BehaviorSubject<string>(this.getRoleFromToken());
  role$ = this.roleSubject.asObservable();

  private getRoleFromToken(): string {
    const token = localStorage.getItem('authToken');
    return token ? this.decodeToken(token)?.role || '' : '';
  }

  setToken(token: string): void {
    localStorage.setItem('authToken', token);
    this.roleSubject.next(this.decodeToken(token)?.role || '');
  }

  clearToken(): void {
    localStorage.removeItem('authToken');
    this.roleSubject.next('');
  }

  decodeToken(token: string): any {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
  getCurrentRole(): string {
    const token = localStorage.getItem('authToken');
    return token ? this.decodeToken(token)?.role || '' : '';
  }

}


