import { Component } from '@angular/core';
import { AxiosService } from '../../../core/axios/axios.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-redemption',
  imports:[CommonModule],
  templateUrl: './redemption.component.html',
  styleUrls: ['./redemption.component.scss']
})
export class RedemptionComponent {
  redemptionData: any[] = [];
  userName: string = 'Guest User';

  constructor(private axiosService: AxiosService) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.userName = payload.name || 'Guest User';
        const userId = payload.userId;

        this.loadUserInfo(userId);
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    } else {
      console.warn('No auth token found.');
    }
  }

  loadUserInfo(userId: number): void {
    this.axiosService
      .request('GET', `http://localhost:8087/user/redemption/${userId}`, {})
      .then(res => {
        this.redemptionData = Array.isArray(res.data) ? res.data : [res.data];
        console.log('Redemption data:', this.redemptionData);
      })
      .catch(err => {
        console.error('Failed to fetch redemption info:', err);
      });
  }
}
