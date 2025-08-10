import { Component, OnInit, inject } from '@angular/core';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // ✅ Needed for filter controls
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';

interface Booking {
  bookingID: number;
  checkInDate: string;
  checkOutDate: string;
  roomId: number;
  status: string;
  userID: number;
}

interface Room {
  roomID: number;
  hotelID: number;
  type?: string;
  price?: number;
}

interface Hotel {
  hotelID: number;
  managerID: number;
  name?: string;
}

interface EnrichedBooking extends Booking {
  hotelId: number;
  hotelName?: string;
  roomType?: string;
  roomPrice?: number;
}

@Component({
  selector: 'app-manager-page',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule], // ✅ Added FormsModule
  templateUrl: './manager-page.component.html',
  styleUrls: ['./manager-page.component.scss']
})
export class ManagerPageComponent implements OnInit {
resetFilters() {
throw new Error('Method not implemented.');
}
  currentManagerId = 0;
  managerHotels: Hotel[] = [];
  managerRooms: Room[] = [];

  private _allBookings: EnrichedBooking[] = [];
  filteredBookings: EnrichedBooking[] = [];

  roomTypeFilter = '';
  checkInFilter = '';
  checkOutFilter = '';
  statusFilter = '';

  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getRoomsForHotel(hotelId: number): Room[] {
    return this.managerRooms.filter(r => r.hotelID === hotelId);
  }

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (!token) {
      console.error('No token found');
      return;
    }

    try {
      const payload = this.authService.decodeToken(token);
      this.currentManagerId = payload.userId || 0;
      console.log('Extracted Manager ID:', this.currentManagerId);
      this.loadData(token);
    } catch (error) {
      console.error('Token decode failed:', error);
    }
  }

  loadData(token: string): void {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

    forkJoin({
      bookings: this.http.get<Booking[]>('http://localhost:8084/users/booking', { headers }),
      rooms: this.http.get<Room[]>('http://localhost:8083/Manager/rooms', { headers }),
      hotels: this.http.get<Hotel[]>('http://localhost:8082/Manager/hotels', { headers })
    }).subscribe({
      next: ({ bookings, rooms, hotels }) => {
        const mappedHotels = hotels.map(h => ({
          hotelID: h.hotelID,
          managerID: h.managerID,
          name: h.name
        }));

        const mappedRooms = rooms.map(r => ({
          roomID: r.roomID,
          hotelID: r.hotelID,
          type: r.type,
          price: r.price
        }));

        this.filterManagerBookings(bookings, mappedRooms, mappedHotels);
      },
      error: (err) => console.error('Error loading data:', err)
    });
  }

  filterManagerBookings(bookings: Booking[], rooms: Room[], hotels: Hotel[]): void {
    const roomMap = new Map(rooms.map(r => [r.roomID, r]));
    const hotelMap = new Map(hotels.map(h => [h.hotelID, h]));

    this.managerHotels = hotels.filter(h => h.managerID === this.currentManagerId);
    this.managerRooms = rooms.filter(r => this.managerHotels.some(h => h.hotelID === r.hotelID));

    const managerRoomIds = new Set(this.managerRooms.map(r => r.roomID));

    this._allBookings = bookings
      .filter(b => managerRoomIds.has(b.roomId))
      .map(b => {
        const room = roomMap.get(b.roomId)!;
        const hotel = hotelMap.get(room.hotelID)!;

        return {
          ...b,
          hotelId: hotel.hotelID,
          hotelName: hotel.name || `Hotel #${hotel.hotelID}`,
          roomType: room.type || 'Unknown',
          roomPrice: room.price || 0
        };
      });

    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredBookings = this._allBookings.filter(b => {
      const matchRoomType = this.roomTypeFilter ? b.roomType?.toLowerCase() === this.roomTypeFilter.toLowerCase() : true;
      const matchStatus = this.statusFilter ? b.status === this.statusFilter : true;

      const bookingCheckIn = new Date(b.checkInDate).toISOString().split('T')[0]; // returns yyyy-mm-dd
      const bookingCheckOut = new Date(b.checkOutDate).toISOString().split('T')[0];

      const matchCheckIn = this.checkInFilter ? bookingCheckIn >= this.checkInFilter : true;
      const matchCheckOut = this.checkOutFilter ? bookingCheckOut <= this.checkOutFilter : true;

      return matchRoomType && matchStatus && matchCheckIn && matchCheckOut;
    });
  }


}
