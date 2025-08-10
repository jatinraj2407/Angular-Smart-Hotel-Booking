# Route Protection Implementation

## How it Works

### 1. AdminGuard Protection
```typescript
// Only ADMIN users can access these routes:
{ path: 'admin', component: AdminPageComponent, canActivate: [AdminGuard] }
{ path: 'ManagersProfiles', component: ManagerProfilesComponent, canActivate: [AdminGuard] }
{ path: 'GuestProfiles', component: UserProfilesComponent, canActivate: [AdminGuard] }
```

### 2. ManagerGuard Protection  
```typescript
// ADMIN or MANAGER users can access these routes:
{ path: 'manager', component: ManagerPageComponent, canActivate: [ManagerGuard] }
{ path: 'AddHotels', component: AddHotelsComponent, canActivate: [ManagerGuard] }
{ path: 'AddRooms', component: AddRoomsComponent, canActivate: [ManagerGuard] }
```

### 3. UserGuard Protection
```typescript
// Any authenticated user can access these routes:
{ path: 'user', component: UsersPageComponent, canActivate: [UserGuard] }
{ path: 'payment', component: PaymentComponent, canActivate: [UserGuard] }
{ path: 'booking', component: BookingComponent, canActivate: [UserGuard] }
```

## Test Scenarios

### Scenario 1: GUEST user tries to access /admin
1. User navigates to `http://localhost:4200/admin`
2. AdminGuard checks user role
3. User role is "GUEST" (not "ADMIN")
4. Shows toast: "Access denied: Admin privileges required"
5. Redirects to `/user` (appropriate dashboard)
6. User stays on their authorized page

### Scenario 2: MANAGER user tries to access /admin  
1. User navigates to `http://localhost:4200/admin`
2. AdminGuard checks user role
3. User role is "MANAGER" (not "ADMIN")
4. Shows toast: "Access denied: Admin privileges required"  
5. Redirects to `/manager` (appropriate dashboard)
6. User stays on their authorized page

### Scenario 3: Unauthenticated user tries to access any protected route
1. User navigates to any protected route
2. Guard checks for authentication token
3. No token found
4. Redirects to `/login`
5. User must authenticate first

### Scenario 4: Token expired
1. User has expired token
2. Guard checks token expiration
3. Token is expired
4. Clears token from localStorage
5. Redirects to `/login`
6. Forces re-authentication

## Features

✅ **URL Manipulation Prevention**: Users cannot bypass security by typing URLs directly
✅ **Role-Based Access Control**: Different access levels for ADMIN, MANAGER, GUEST
✅ **Token Validation**: Checks for valid, non-expired tokens
✅ **User-Friendly Messages**: Shows clear error messages via toast notifications
✅ **Smart Redirects**: Sends users to their appropriate dashboard
✅ **Stays on Current Page**: Unauthorized users don't navigate away unnecessarily
✅ **Console Logging**: Detailed logs for debugging access attempts

## Error Messages

- **No Authentication**: "Please log in to access this page"
- **Insufficient Privileges**: "Access denied: Admin privileges required"
- **Token Issues**: Automatically handles expired/invalid tokens

## Enhanced Redirection Logic

| User Role | Tries to Access | Redirected To | Message |
|-----------|----------------|---------------|---------|
| GUEST     | /admin         | /user         | Access denied: Admin privileges required |
| GUEST     | /manager       | /user         | Access denied: Manager privileges required |
| MANAGER   | /admin         | /manager      | Access denied: Admin privileges required |
| MANAGER   | /user          | /manager      | Access denied: This page is for guests only |
| MANAGER   | /booking       | /manager      | Access denied: This page is for guests only |
| MANAGER   | /payment       | /manager      | Access denied: This page is for guests only |
| ADMIN     | /user          | /admin        | Access denied: This page is for guests only |
| ADMIN     | /admin         | ✅ Allowed    | - |
| ADMIN     | /manager       | ✅ Allowed    | - |
| Any       | No token       | /login        | Please log in to access this page |

## Role Segregation

### ✅ ADMIN Can Access:
- Admin pages: `/admin`, `/ManagersProfiles`, `/GuestProfiles`
- Manager pages: `/manager`, `/AddHotels`, `/AddRooms`
- ❌ **Cannot access Guest pages**: `/user`, `/booking`, `/payment`, etc.

### ✅ MANAGER Can Access:
- Manager pages: `/manager`, `/AddHotels`, `/AddRooms`
- ❌ **Cannot access Admin pages**: `/admin`, `/ManagersProfiles`, `/GuestProfiles`
- ❌ **Cannot access Guest pages**: `/user`, `/booking`, `/payment`, etc.

### ✅ GUEST/USER Can Access:
- Guest pages: `/user`, `/booking`, `/payment`, `/loyality`, etc.
- ❌ **Cannot access Admin pages**: `/admin`, `/ManagersProfiles`, `/GuestProfiles`
- ❌ **Cannot access Manager pages**: `/manager`, `/AddHotels`, `/AddRooms` 
