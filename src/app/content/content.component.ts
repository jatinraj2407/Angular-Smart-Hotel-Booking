import { Component } from '@angular/core';
import { LoginComponent } from '../features/login/login.component';
// import { ProfileComponent } from '../features/profile/profile.component';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [LoginComponent,NgIf],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {
  isLoggedIn: boolean = false;
  userData: any = null;

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      this.isLoggedIn = true;
      this.userData = this.decodeToken(token);
      console.info(this.userData)
    }
  }

  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (err) {
      console.error('Failed to decode token:', err);
      return null;
    }
  }
}
