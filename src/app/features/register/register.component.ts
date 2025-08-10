import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AxiosService } from '../../core/axios/axios.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  toastMessage = '';
  toastType = 'success';

  user: any = {
    name: '',
    email: '',
    password: '',
    contactNumber: '',
    role: 'GUEST'
  };

  constructor(private router: Router, private axiosService: AxiosService) {}

  confirmCreate(): void {
    this.axiosService
      .request('POST', 'http://localhost:8081/auth/register', this.user)
      .then(() => {
        this.showToast('User registered successfully', 'success');
        this.resetForm();
      })
      .catch(() => this.showToast('Failed to register user', 'danger'));
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }

  resetForm(): void {
    this.user = {
      name: '',
      email: '',
      password: '',
      contactNumber: '',
      role: 'GUEST'
    };
  }
}
