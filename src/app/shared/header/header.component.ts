import { AuthService } from './../../core/auth/auth.service';
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input() pageTitle!: string;

  showLogout: boolean = false;
  userRole: string = '';
  navs: NavLinks[] = [];

  private allNavs: NavLinks[] = [
    { name: 'Dashboard', path: '/admin', roles: ['ADMIN'] },
    {name:'Managers',path:'/ManagersProfiles',roles:['ADMIN']},
    {name:'Guests',path:'/GuestProfiles',roles:['ADMIN']},
    { name: 'Booking', path: '/ManagerBooked', roles: ['MANAGER'] },
    { name: 'Add Hotels', path: '/AddHotels', roles: ['MANAGER'] },
    { name: 'Add Rooms', path: '/AddRooms', roles: ['MANAGER'] },
    { name: 'Booking', path: '/Booking', roles: ['GUEST'] },
    { name: 'Booking History', path: '/bookingHistory', roles: ['GUEST', 'USER'] },
    //  { name: 'Payment ', path: '/payment', roles: ['GUEST', 'USER'] },
    { name: 'PaymentHistory ', path: '/paymenthistory', roles: ['GUEST', 'USER'] },
    // { name: 'BookedInfo ', path: '/bookedInfo', roles: ['GUEST', 'USER'] },
    { name: 'Loyality Points', path: '/loyality', roles: ['GUEST', 'USER'] },
    // { name: 'Redemption History', path: '/redemption', roles: ['GUEST', 'USER'] },
    // { name: 'Login', path: '/login', roles: [''] },
    // { name: 'Register', path: '/register', roles: [''] },
    { name: 'My Profile', path: '/user', roles: ['GUEST', 'USER','MANAGER'] },
  ];





  constructor(private router: Router, private authService:AuthService) {}

  ngOnInit(): void {
    this.authService.role$.subscribe(role => {
      this.userRole = role;
      this.showLogout = !!role;
      this.navs = this.allNavs.filter(nav => !nav.roles || nav.roles.includes(role));
    });
  }xtractRole(token: string | null): string {
    if (!token) return '';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role || '';
    } catch (err) {
      console.error('Token decoding failed:', err);
      return '';
    }
  }

  logout(): void {
    this.authService.clearToken();
    this.router.navigate(['/login']);
    console.log('Logout successful');
  }
}

export class NavLinks {
  name!: string;
  path!: string;
  roles?: string[];
}
