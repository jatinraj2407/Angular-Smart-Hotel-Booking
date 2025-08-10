import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { AxiosService } from '../../../core/axios/axios.service';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss']
})
export class AdminPageComponent implements OnInit {
  isAuthorized = false;
  hotels: any[] = [];
  users:any[]=[];
  managers:any[]=[];

  constructor(
    private authService: AuthService,
    private router: Router,
    private axiosService: AxiosService
  ) {}

  ngOnInit(): void {
    const role = this.authService.getCurrentRole();

    if (role === 'ADMIN') {
      this.isAuthorized = true;
      this.loadHotels();
      this.loadUsers();
      this.loadManagers();
    } else {
      this.router.navigate(['/login']);
    }
  }

  private loadHotels(): void {
    this.axiosService
      .request('GET', 'http://localhost:8082/Manager/hotels', {})
      .then((res) => {
        this.hotels = res.data || [];
      })
      .catch((err) => console.error('Error fetching hotels:', err));
  }

  private loadUsers(): void {
    this.axiosService
      .request('GET', 'http://localhost:8081/admin/users/Guests', {})
      .then((res) => {
        this.users = res.data || [];
      })
      .catch((err) => console.error('Error fetching hotels:', err));
  }

  private loadManagers(): void {
    this.axiosService
      .request('GET', 'http://localhost:8081/admin/users/Managers', {})
      .then((res) => {
        this.managers = res.data || [];
      })
      .catch((err) => console.error('Error fetching hotels:', err));
  }

}
