import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';
 
@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userRole = this.authService.getCurrentRole();
    const token = localStorage.getItem('authToken');
 
    console.log('AdminGuard: Checking access to:', state.url);
    console.log('User role:', userRole);
 
    // Check if user is authenticated
    if (!token) {
      console.warn('AdminGuard: No authentication token found');
      this.showUnauthorizedMessage('Please log in to access this page');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Check if user has admin role
    if (userRole !== 'ADMIN') {
      console.warn('AdminGuard: Access denied. User role:', userRole, 'Required: ADMIN');
      this.showUnauthorizedMessage('Access denied: Admin privileges required');
      this.redirectToUserPage(userRole);
      return false;
    }
 
    console.log('AdminGuard: Access granted for ADMIN user');
    return true;
  }
 
  private showUnauthorizedMessage(message: string): void {
    // Create and show a toast notification
    const toast = document.createElement('div');
    toast.className = 'unauthorized-toast';
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f8d7da;
        color: #721c24;
        padding: 12px 20px;
        border-radius: 6px;
        border: 1px solid #f5c6cb;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-exclamation-triangle" style="margin-right: 8px;"></i>
        ${message}
      </div>
    `;
 
    document.body.appendChild(toast);
 
    // Remove toast after 4 seconds
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }
 
  private redirectToUserPage(userRole: string): void {
    switch (userRole) {
      case 'MANAGER':
        this.router.navigate(['/manager']);
        break;
      case 'GUEST':
      case 'USER':
        this.router.navigate(['/user']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
 
@Injectable({
  providedIn: 'root'
})
export class ManagerGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userRole = this.authService.getCurrentRole();
    const token = localStorage.getItem('authToken');
 
    console.log('ManagerGuard: Checking access to:', state.url);
    console.log('User role:', userRole);
 
    if (!token) {
      console.warn('ManagerGuard: No authentication token found');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Allow both ADMIN and MANAGER roles
    if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
      console.warn('ManagerGuard: Access denied. User role:', userRole, 'Required: ADMIN or MANAGER');
      this.showUnauthorizedMessage('Access denied: Manager privileges required');
      this.redirectToUserPage(userRole);
      return false;
    }
 
    console.log('ManagerGuard: Access granted for', userRole, 'user');
    return true;
  }
 
  private showUnauthorizedMessage(message: string): void {
    // Create and show a toast notification
    const toast = document.createElement('div');
    toast.className = 'unauthorized-toast';
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #fff3cd;
        color: #856404;
        padding: 12px 20px;
        border-radius: 6px;
        border: 1px solid #ffeaa7;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-exclamation-triangle" style="margin-right: 8px;"></i>
        ${message}
      </div>
    `;
 
    document.body.appendChild(toast);
 
    // Remove toast after 4 seconds
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }
 
  private redirectToUserPage(userRole: string): void {
    switch (userRole) {
      case 'GUEST':
      case 'USER':
        this.router.navigate(['/user']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
 
@Injectable({
  providedIn: 'root'
})
export class UserGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userRole = this.authService.getCurrentRole();
    const token = localStorage.getItem('authToken');
 
    console.log('UserGuard: Checking access to:', state.url);
    console.log('User role:', userRole);
 
    if (!token) {
      console.warn('UserGuard: No authentication token found');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Only allow GUEST/USER roles (prevent MANAGER from accessing guest pages)
    if (userRole !== 'GUEST' && userRole !== 'USER') {
      console.warn('UserGuard: Access denied. User role:', userRole, 'Required: GUEST or USER');
      this.showUnauthorizedMessage('Access denied: This page is for guests only');
      this.redirectToRolePage(userRole);
      return false;
    }
 
    console.log('UserGuard: Access granted for', userRole, 'user');
    return true;
  }
 
  private showUnauthorizedMessage(message: string): void {
    // Create and show a toast notification
    const toast = document.createElement('div');
    toast.className = 'unauthorized-toast';
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #d1ecf1;
        color: #0c5460;
        padding: 12px 20px;
        border-radius: 6px;
        border: 1px solid #bee5eb;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-info-circle" style="margin-right: 8px;"></i>
        ${message}
      </div>
    `;
 
    document.body.appendChild(toast);
 
    // Remove toast after 4 seconds
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }
 
  private redirectToRolePage(userRole: string): void {
    switch (userRole) {
      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;
      case 'MANAGER':
        this.router.navigate(['/manager']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
 
@Injectable({
  providedIn: 'root'
})
export class ManagerOnlyGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userRole = this.authService.getCurrentRole();
    const token = localStorage.getItem('authToken');
 
    console.log('ManagerOnlyGuard: Checking access to:', state.url);
    console.log('User role:', userRole);
 
    if (!token) {
      console.warn('ManagerOnlyGuard: No authentication token found');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Only allow MANAGER role (exclude ADMIN and GUEST)
    if (userRole !== 'MANAGER') {
      console.warn('ManagerOnlyGuard: Access denied. User role:', userRole, 'Required: MANAGER only');
      this.showUnauthorizedMessage('Access denied: Manager-only area');
      this.redirectToRolePage(userRole);
      return false;
    }
 
    console.log('ManagerOnlyGuard: Access granted for MANAGER user');
    return true;
  }
 
  private showUnauthorizedMessage(message: string): void {
    // Create and show a toast notification
    const toast = document.createElement('div');
    toast.className = 'unauthorized-toast';
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f8d7da;
        color: #721c24;
        padding: 12px 20px;
        border-radius: 6px;
        border: 1px solid #f5c6cb;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-ban" style="margin-right: 8px;"></i>
        ${message}
      </div>
    `;
 
    document.body.appendChild(toast);
 
    // Remove toast after 4 seconds
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }
 
  private redirectToRolePage(userRole: string): void {
    switch (userRole) {
      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;
      case 'GUEST':
      case 'USER':
        this.router.navigate(['/user']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
 
@Injectable({
  providedIn: 'root'
})
export class UserOrManagerGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userRole = this.authService.getCurrentRole();
    const token = localStorage.getItem('authToken');
 
    console.log('UserOrManagerGuard: Checking access to:', state.url);
    console.log('User role:', userRole);
 
    if (!token) {
      console.warn('UserOrManagerGuard: No authentication token found');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Allow GUEST, USER, and MANAGER roles
    if (userRole !== 'GUEST' && userRole !== 'USER' && userRole !== 'MANAGER') {
      console.warn('UserOrManagerGuard: Access denied. User role:', userRole, 'Required: GUEST, USER, or MANAGER');
      this.showUnauthorizedMessage('Access denied: User or Manager privileges required');
      this.redirectToRolePage(userRole);
      return false;
    }
 
    console.log('UserOrManagerGuard: Access granted for', userRole, 'user');
    return true;
  }
 
  private showUnauthorizedMessage(message: string): void {
    // Create and show a toast notification
    const toast = document.createElement('div');
    toast.className = 'unauthorized-toast';
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #d1ecf1;
        color: #0c5460;
        padding: 12px 20px;
        border-radius: 6px;
        border: 1px solid #bee5eb;
        z-index: 9999;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-info-circle" style="margin-right: 8px;"></i>
        ${message}
      </div>
    `;
 
    document.body.appendChild(toast);
 
    // Remove toast after 4 seconds
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 4000);
  }
 
  private redirectToRolePage(userRole: string): void {
    switch (userRole) {
      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
 
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}
 
  canActivate(): boolean {
    const token = localStorage.getItem('authToken');
 
    if (!token) {
      console.warn('AuthGuard: No authentication token found');
      this.router.navigate(['/login']);
      return false;
    }
 
    // Check if token is expired
    try {
      const payload = this.authService.decodeToken(token);
      const currentTime = Math.floor(Date.now() / 1000);
 
      if (payload.exp && payload.exp < currentTime) {
        console.warn('AuthGuard: Token has expired');
        this.authService.clearToken();
        this.router.navigate(['/login']);
        return false;
      }
    } catch (error) {
      console.error('AuthGuard: Invalid token format');
      this.authService.clearToken();
      this.router.navigate(['/login']);
      return false;
    }
 
    return true;
  }
}