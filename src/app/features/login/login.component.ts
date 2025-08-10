import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AxiosService } from '../../core/axios/axios.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  user = { email: '', password: '' };
  errorMessage = '';

  constructor(
    private axiosService: AxiosService,
    private router: Router,
    private authService: AuthService
  ) {}

  onSubmitLogin(): void {
    this.axiosService
      .request('POST', 'http://localhost:8081/auth/login', this.user)
      .then(response => {
        const token = response.data?.token;
        if (token) {
          this.authService.setToken(token);
          const role = this.authService.decodeToken(token)?.role;
          switch (role) {
            case 'ADMIN':
              this.router.navigate(['/admin']);
              break;
            case 'MANAGER':
              this.router.navigate(['/manager']);
              break;
            case 'GUEST':
              this.router.navigate(['/user']);
              break;
            default:
              this.errorMessage = 'Unknown role. Access denied.';
          }
        } else {
          this.errorMessage = 'No token received.';
        }
      })
      .catch(error => {
        console.error('Login error:', error);
        this.errorMessage =
          error.response?.data?.message || error.message || 'Login failed.';
      });
  }
}
