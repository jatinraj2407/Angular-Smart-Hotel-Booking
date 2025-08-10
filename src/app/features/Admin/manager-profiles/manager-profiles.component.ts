import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AxiosService } from '../../../core/axios/axios.service';

@Component({
  selector: 'app-manager-profiles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager-profiles.component.html',
  styleUrls: ['./manager-profiles.component.scss']
})
export class ManagerProfilesComponent {
  managers: any[] = [];
  selectedManager: any = null;
  newManager: any = {
    name: '',
    email: '',
    password: '',
    contactNumber: '',
    role: 'MANAGER'
  };

  showEditModal = false;
  showDeleteModal = false;
  showCreateModal = false;
  toastMessage = '';
  toastType = 'success';

  constructor(private router: Router, private axiosService: AxiosService) {}

  ngOnInit(): void {
    const role = this.getCurrentRole();
    if (role !== 'ADMIN') {
      this.router.navigate(['/login']);
    } else {
      this.loadManagers();
    }
  }

  getCurrentRole(): string {
    const token = localStorage.getItem('authToken');
    return token ? JSON.parse(atob(token.split('.')[1]))?.role || '' : '';
  }

  loadManagers(): void {
    this.axiosService
      .request('GET', 'http://localhost:8081/admin/users/Managers', {})
      .then(res => {
        this.managers = res.data;
      })
      .catch(err => this.showToast('Failed to load managers', 'danger'));
  }

  openEditModal(manager: any): void {
    this.selectedManager = { ...manager };
    this.showEditModal = true;
  }

  openDeleteModal(manager: any): void {
    this.selectedManager = manager;
    this.showDeleteModal = true;
  }

  openCreateModal(): void {
    this.newManager = {
      name: '',
      email: '',
      password: '',
      contactNumber: '',
      role: 'MANAGER'
    };
    this.showCreateModal = true;
  }

  confirmEdit(): void {
    const url = `http://localhost:8081/admin/users/${this.selectedManager.id}`;

    this.axiosService
      .request('PUT', url, this.selectedManager)
      .then(res => {
        const index = this.managers.findIndex(m => m.id === res.data.id);
        if (index !== -1) {
          this.managers[index] = res.data;
        }
        this.showToast('Manager updated successfully', 'success');
        this.closeModals();
      })
      .catch(() => this.showToast('Failed to update manager', 'danger'));
  }



  confirmDelete(): void {
    const url = `http://localhost:8081/admin/users/`;
    this.axiosService
      .request('DELETE', url, {id:this.selectedManager.id})
      .then(() => {
        this.managers = this.managers.filter(m => m.id !== this.selectedManager.id);
        this.showToast('Manager deleted successfully', 'success');
        this.closeModals();
      })
      .catch(() => this.showToast('Failed to delete manager', 'danger'));
  }

  confirmCreate(): void {
    this.axiosService
      .request('POST', 'http://localhost:8081/auth/register', this.newManager)
      .then(res => {
        this.showToast('Manager created successfully', 'success');
        this.closeModals();
        this.loadManagers();
      })
      .catch(() => this.showToast('Failed to create manager', 'danger'));

    }

  closeModals(): void {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showCreateModal = false;
    this.selectedManager = null;
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 3000);
  }
}
