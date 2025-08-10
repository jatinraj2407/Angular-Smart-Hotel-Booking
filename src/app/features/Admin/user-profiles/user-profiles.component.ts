import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AxiosService } from '../../../core/axios/axios.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-profiles',
  imports: [CommonModule,FormsModule],
  templateUrl: './user-profiles.component.html',
  styleUrl: './user-profiles.component.scss'
})
export class UserProfilesComponent {
  guests: any[] = [];
  selectedUsers: any = null;
  newUser: any = {
    name: '',
    email: '',
    password: '',
    contactNumber: '',
    role: 'GUEST'
  };

  toastMessage = '';
  toastType = 'success';

  showEditModal = false;
  showDeleteModal = false;
  showCreateModal = false;
  constructor(private router: Router, private axiosService: AxiosService) {}

  ngOnInit(): void {
    const role = this.getCurrentRole();
    if (role !== 'ADMIN') {
      this.router.navigate(['/login']);
    } else {
      this.loadUsers();
    }
  }

  loadUsers(): void {
    this.axiosService
      .request('GET', 'http://localhost:8081/admin/users/Guests', {})
      .then(res => {
        this.guests = res.data;
      })
      .catch(err => console.error('Error loading managers:', err));
  }

  getCurrentRole(): string {
    const token = localStorage.getItem('authToken');
    return token ? JSON.parse(atob(token.split('.')[1]))?.role || '' : '';
  }

  openEditModal(users: any): void {
    this.selectedUsers= { ...users };
    this.showEditModal = true;
  }

  openDeleteModal(users: any): void {
    this.selectedUsers = users;
    this.showDeleteModal = true;
  }

  openCreateModal(): void {
    this.newUser = {
      name: '',
      email: '',
      contactNumber: '',
      password:'',
      role: 'GUEST'
    };
    this.showCreateModal = true;
  }

  confirmEdit(): void {
    const url = `http://localhost:8081/admin/users/${this.selectedUsers.id}`;

    this.axiosService
      .request('PUT', url, this.selectedUsers)
      .then(res => {
        const index = this.guests.findIndex(m => m.id === res.data.id);
        if (index !== -1) {
          this.guests[index] = res.data;
        }
        this.showToast('Manager updated successfully', 'success');
        this.closeModals();
      })
      .catch(() => this.showToast('Failed to update manager', 'danger'));
  }

  confirmDelete(): void {
    const url = `http://localhost:8081/admin/users/`;
    this.axiosService
      .request('DELETE', url, {id:this.selectedUsers.id})
      .then(() => {
        this.guests = this.guests.filter(m => m.id !== this.selectedUsers.id);
        this.closeModals();
      })
      .catch(err => console.error('Error deleting User:', err));
  }

  closeModals(): void {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showCreateModal = false;
    this.selectedUsers = null;
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 3000);
  }
}

