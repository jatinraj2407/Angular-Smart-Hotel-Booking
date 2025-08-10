import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { AdminPageComponent } from './features/Admin/admin-page/admin-page.component';
import { ManagerProfilesComponent } from './features/Admin/manager-profiles/manager-profiles.component';
import { UserProfilesComponent } from './features/Admin/user-profiles/user-profiles.component';
import { ManagerPageComponent } from './features/Manager/manager-page/manager-page.component';
import { RegisterComponent } from './features/register/register.component';
import { UsersPageComponent } from './features/Users/users-page/users-page.component';
import { LoyalityComponent } from './features/Users/loyality/loyality.component';
import { BookingHistoryComponent } from './features/Users/booking-history/booking-history.component';
import { BookingComponent } from './features/Users/booking/booking.component';
import { AddRoomsComponent } from './features/Manager/add-rooms/add-rooms.component';
import { AddHotelsComponent } from './features/Manager/add-hotels/add-hotels.component';
import { PaymentComponent } from './features/Users/payment/payment.component';
import { PaymentHistoryComponent } from './features/Users/payment-history/payment-history.component';
import { BookedInfoComponent } from './features/Users/booked-info/booked-info.component';
import { AdminGuard, ManagerGuard, ManagerOnlyGuard, UserGuard, AuthGuard, UserOrManagerGuard } from './core/auth/auth.guard';
 
export const routes: Routes = [
  // Public routes (no authentication required)
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
 
  // Admin-only routes (ADMIN role ONLY - Managers CANNOT access)
  { path: 'admin', component: AdminPageComponent, canActivate: [AdminGuard] },
  { path: 'ManagersProfiles', component: ManagerProfilesComponent, canActivate: [AdminGuard] },
  { path: 'GuestProfiles', component: UserProfilesComponent, canActivate: [AdminGuard] },
 
  // Manager routes (ADMIN or MANAGER role required)
  { path: 'manager', component: ManagerPageComponent, canActivate: [ManagerGuard] },
  { path: 'ManagerBooked', component: ManagerPageComponent, canActivate: [ManagerGuard] },
  { path: 'AddHotels', component: AddHotelsComponent, canActivate: [ManagerGuard] },
  { path: 'AddRooms', component: AddRoomsComponent, canActivate: [ManagerGuard] },
 
  // Guest/User routes (GUEST/USER and MANAGER roles can access)
  { path: 'user', component: UsersPageComponent, canActivate: [UserOrManagerGuard] },
  { path: 'bookingHistory', component: BookingHistoryComponent, canActivate: [UserGuard] },
  { path: 'loyality', component: LoyalityComponent, canActivate: [UserGuard] },
  { path: 'Booking', component: BookingComponent, canActivate: [UserGuard] },
  { path: 'booking', component: BookingComponent, canActivate: [UserGuard] }, // Added lowercase variant
  { path: 'paymenthistory', component: PaymentHistoryComponent, canActivate: [UserGuard] },
  { path: 'payment', component: PaymentComponent, canActivate: [UserGuard] },
  { path: 'bookedInfo', component: BookedInfoComponent, canActivate: [UserGuard] },
 
  // Default route
  { path: '', redirectTo: 'login', pathMatch: 'full' },
 
  // Catch-all route for invalid URLs (redirect to appropriate page based on role)
  { path: '**', redirectTo: 'login' }
];