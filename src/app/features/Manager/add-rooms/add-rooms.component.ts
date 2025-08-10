import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AxiosService } from '../../../core/axios/axios.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

interface Room {
  roomID: number;
  hotelID?: number;
  type: 'Double' | 'Suite' | 'Single';
  price: number;
  availability: 'available';
  features: string;
  imageUrl?: string;
}

interface Hotel {
  hotelID: number;
  name: string;
  location: string;
  managerID: number;
  amenities: string;
  rating: number;
}

@Component({
  selector: 'app-add-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-rooms.component.html',
  styleUrls: ['./add-rooms.component.scss']
})
export class AddRoomsComponent implements OnInit {
  rooms: Room[] = [];
  hotels: Hotel[] = [];
  room: Room = this.newRoom();
  showForm = false;
  currentManagerID = 0;

  readonly roomTypes: Room['type'][] = ['Double', 'Suite', 'Single'];

  imageList = [
    'https://cdn.tatlerasia.com/asiatatler/i/hk/2021/07/07032140-most-expensive-hotel-rooms-suites-in-the-world-wilson3_cover_2000x1334.jpeg',
    'https://global.nagoyakankohotel.co.jp/wp-content/uploads/sites/7/2023/08/ComfortTwin_24_night.jpg',
    'https://www.luxurytravelmagazine.com/files/610/6/1416/Mauna-Kea-Beach-Hotel-interior-guestroom-PlumeriaBeachClubKing_big_bu.jpg',
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'
  ];

  constructor(
    private axiosService: AxiosService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.currentManagerID = this.authService.decodeToken(token).userId;

    const role = this.authService.getCurrentRole();
    if (role !== 'MANAGER') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadHotels();
  }

  newRoom(): Room {
    return {
      roomID: 0,
      type: 'Double',
      price: 0,
      availability: 'available',
      features: '',
      imageUrl: ''
    };
  }

  loadHotels(): void {
    this.axiosService.request('GET', 'http://localhost:8082/Manager/hotels', {})
      .then(res => {
        this.hotels = res.data.filter((h: Hotel) => h.managerID === this.currentManagerID);
        this.loadRooms();
      })
      .catch(() => this.showToast('Failed to load hotels', 'danger'));
  }

  loadRooms(): void {
    this.axiosService.request('GET', 'http://localhost:8083/Manager/rooms', {})
      .then(res => {
        const validHotelIDs = new Set(this.hotels.map(h => h.hotelID));
        this.rooms = res.data
          .filter((r: Room) => validHotelIDs.has(Number(r.hotelID)))
          .map((room: Room, i: number) => ({
            ...room,
            imageUrl: room.imageUrl || this.imageList[i % this.imageList.length]
          }));
        this.cdr.detectChanges();
      })
      .catch(() => this.showToast('Failed to load rooms', 'danger'));
  }

  getAvailableRoomTypes(hotelID: number): Room['type'][] {
    const counts: Record<Room['type'], number> = { Double: 0, Suite: 0, Single: 0 };

    this.rooms.forEach(r => {
      if (r.hotelID === hotelID) {
        counts[r.type]++;
      }
    });

    return this.roomTypes.filter(type => counts[type] < 3 || type === this.room.type);
  }

  addOrUpdateRoom(): void {
    if (!this.room.hotelID || !this.room.type || !this.room.price || !this.room.features) {
      this.showToast('Please fill in all fields.', 'danger');
      return;
    }

    const selectedHotelID = Number(this.room.hotelID);
    const hotel = this.hotels.find(h => h.hotelID === selectedHotelID);
    if (!hotel || hotel.managerID !== this.currentManagerID) {
      this.showToast('You can only add rooms to your own hotels.', 'danger');
      return;
    }

    const roomType = this.room.type;
    const existingTypeCount = this.rooms.filter(
      r => r.hotelID === selectedHotelID && r.type === roomType
    ).length;

    const isNew = this.room.roomID === 0;
    if (isNew && existingTypeCount >= 3) {
      this.showToast(`Not Available`, 'danger');
      return;
    }

    this.room.imageUrl = this.imageList[Math.floor(Math.random() * this.imageList.length)];

    if (!isNew && !this.isRoomEditable(this.room)) {
      this.showToast('You can only modify rooms for your own hotels.', 'danger');
      return;
    }

    const method = isNew ? 'POST' : 'PUT';
    const url = isNew
      ? 'http://localhost:8083/Manager/rooms/add'
      : `http://localhost:8083/Manager/rooms/update/${this.room.roomID}`;

    this.axiosService.request(method, url, this.room)
      .then(() => {
        this.showToast(`Room ${isNew ? 'added' : 'updated'} successfully.`, 'success');
        this.resetAndReload();
      })
      .catch(() => this.showToast(`Failed to ${isNew ? 'add' : 'update'} room`, 'danger'));
  }

  deleteRoom(roomID: number): void {
    const room = this.rooms.find(r => r.roomID === roomID);
    if (!room || !this.isRoomEditable(room)) {
      this.showToast('You can only delete rooms you own.', 'danger');
      return;
    }

    if (!confirm('Are you sure?')) return;

    this.axiosService.request('DELETE', `http://localhost:8083/Manager/rooms/delete/${roomID}`, {})
      .then(() => {
        this.showToast('Room deleted successfully.', 'success');
        this.resetAndReload();
      })
      .catch(() => this.showToast('Failed to delete room', 'danger'));
  }

  editRoom(room: Room): void {
    if (!this.isRoomEditable(room)) {
      this.showToast('You can only edit rooms for your own hotels.', 'danger');
      return;
    }
    this.room = { ...room };
    this.showForm = true;
  }

  toggleSidebar(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.room = this.newRoom();
  }

  resetAndReload(): void {
    this.room = this.newRoom();
    this.showForm = false;
    this.loadRooms();
  }

  isRoomEditable(room: Room): boolean {
    const selectedHotelID = Number(room.hotelID);
    return !!this.hotels.find(h => h.hotelID === selectedHotelID);
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    alert(`${type.toUpperCase()}: ${message}`);
  }

  trackByRoomID(index: number, room: Room): number {
    return room.roomID;
  }

  getHotelName(hotelID?: number): string {
    const selectedHotelID = Number(hotelID);
    const hotel = this.hotels.find(h => h.hotelID === selectedHotelID);
    return hotel ? hotel.name : 'Unknown';
  }
}
