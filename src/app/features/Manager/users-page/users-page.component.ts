import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AxiosService } from '../../../core/axios/axios.service';


@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-page.component.html',
  styleUrls: ['./users-page.component.scss']
})
export class UsersPageComponent {
  user: any = {};
  editedUser: any = {};
  showEditModal = false;

  toastMessage = '';
  toastType: 'success' | 'danger' = 'success';

  constructor(private axiosService: AxiosService) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const name = payload.name || 'Guest User';
      this.loadUserInfo(payload.userId);
    }
  }

  loadUserInfo(id:number):void{
    this.axiosService.request(
      "GET",
      `http://localhost:8081/user/user/${id}`,
      {}
    )
    .then(res=>{
      this.user = {
          id: res.data.id,
          name:res.data.name,
          email: res.data.email || '',
          contactNumber: res.data.contactNumber || '',
          role: res.data.role || '',
          avatar: `https://images.pexels.com/photos/1440476/pexels-photo-1440476.jpeg`
        };
      console.log(res.data);
    })
    .catch(err=>console.log(err))
  }

  openEditModal(): void {
    this.editedUser = { ...this.user };
    this.showEditModal = true;
  }

  confirmEdit(): void {
    const url = `http://localhost:8081/admin/users/${this.editedUser.id}`;
    this.axiosService
      .request('PUT', url, this.editedUser)
      .then(res => {
        this.user = { ...res.data };
        this.user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.user.name)}&background=0D8ABC&color=fff&size=128`;
        this.showToast('Profile updated successfully', 'success');
        this.closeModals();
      })
      .catch(() => this.showToast('Failed to update profile', 'danger'));
  }

  closeModals(): void {
    this.showEditModal = false;
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }
}
