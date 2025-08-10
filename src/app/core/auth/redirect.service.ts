import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RedirectService {
  constructor(private authService: AuthService, private router: Router) {}

  /**
   * Redirects user to their appropriate dashboard based on role
   */
  redirectToUserDashboard(): void {
    const userRole = this.authService.getCurrentRole();

    console.log('RedirectService: Redirecting user with role:', userRole);

    switch (userRole) {
      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;
      case 'MANAGER':
        this.router.navigate(['/manager']);
        break;
      case 'GUEST':
      case 'USER':
        this.router.navigate(['/user']);
        break;
      default:
        console.warn('RedirectService: Unknown role, redirecting to login');
        this.router.navigate(['/login']);
    }
  }

  /**
   * Checks if current user can access admin routes
   */
  canAccessAdmin(): boolean {
    const userRole = this.authService.getCurrentRole();
    return userRole === 'ADMIN';
  }

  /**
   * Checks if current user can access manager routes
   */
  canAccessManager(): boolean {
    const userRole = this.authService.getCurrentRole();
    return userRole === 'ADMIN' || userRole === 'MANAGER';
  }

  /**
   * Checks if current user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    if (!token) return false;

    try {
      const payload = this.authService.decodeToken(token);
      const currentTime = Math.floor(Date.now() / 1000);

      // Check if token is expired
      if (payload.exp && payload.exp < currentTime) {
        this.authService.clearToken();
        return false;
      }

      return true;
    } catch (error) {
      this.authService.clearToken();
      return false;
    }
  }

  /**
   * Gets user information from token
   */
  getUserInfo(): any {
    const token = localStorage.getItem('authToken');
    if (!token) return null;

    try {
      return this.authService.decodeToken(token);
    } catch (error) {
      return null;
    }
  }
}
