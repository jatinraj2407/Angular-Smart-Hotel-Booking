import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AxiosService } from '../../../core/axios/axios.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.scss']
})
export class BookingComponent implements OnInit {
  location = '';
  roomType = '';
  checkInDate = '';
  checkOutDate = '';
  hotels: any[] = [];
  filteredHotels: any[] = [];
  rooms: any[] = [];
  bookings: any[] = [];
  today: string = '';

  selectedHotel: any = null;
  availableRooms: any[] = [];

  hotelCheckInDate: string = '';
  hotelCheckOutDate: string = '';

  toastMessage = '';
  toastType: 'success' | 'danger' = 'success';

  modalVisible = false;
  currentIndex = 0;

  touchStartX: number = 0;

 otherHotelsStartIndex: number = 0;
  carouselItemsPerPage: number = 3;

  constructor(private axiosService: AxiosService, private authService: AuthService,private router:Router) {}

  ngOnInit(): void {
    this.loadHotels();
    this.loadRooms();
    this.loadBookings();
    this.onResize();
    this.today = new Date().toISOString().split('T')[0];
  }

  get allOtherHotels(): any[] {
    if (!this.selectedHotel || !this.hotels) {
      return [];
    }
    return this.hotels.filter(h => h.hotelID !== this.selectedHotel.hotelID);
  }

  loadHotels(): void {
    const groupFolders = ['group1', 'group2', 'group3', 'group4', 'group5'];
    const imageFilenames = [
      'image1.jpg',
      'image2.jpg',
      'image3.jpg',
      'image4.jpg',
      'image5.jpg'
    ];

    this.axiosService
      .request('GET', 'http://localhost:8082/Manager/hotels', {})
      .then(res => {
        this.hotels = res.data.map((hotel: any) => {
          const folderIndex = hotel.hotelID % groupFolders.length; // Assuming hotel.id is numeric
          const folder = groupFolders[folderIndex];
          const primaryImage = `assets/${folder}/image1.jpg`;

          hotel.image = primaryImage;

          hotel.images = imageFilenames.map((filename, index) => {
            return index === 0 ? primaryImage : `assets/${folder}/${filename}`;
          });
          hotel.reviews = [
            {
              name: 'Priya S.',
              date: 'July 2025',
              rating: 4.5,
              comment: 'Loved the cozy vibes and attentive staff!'
            },
            {
              name: 'Arjun V.',
              date: 'June 2025',
              rating: 5,
              comment: 'Perfect location, great amenities, worth every penny.'
            }
          ];

          return hotel;
        });

        this.filteredHotels = this.hotels;
      })
      .catch(() => this.showToast('Failed to load hotels', 'danger'));
  }


  loadRooms(): void {
    this.axiosService
      .request('GET', 'http://localhost:8083/Manager/rooms', {})
      .then(res => {
        this.rooms = res.data;
      })
      .catch(() => this.showToast('Failed to load rooms', 'danger'));
  }

  loadBookings(): void {
    this.axiosService
      .request('GET', 'http://localhost:8084/users/booking', {})
      .then(res => {
        this.bookings = res.data;
      })
      .catch(() => this.showToast('Failed to load bookings', 'danger'));
  }

  applyFilters(): void {
    const loc = this.location.trim().toLowerCase();

    this.filteredHotels = this.hotels.filter(hotel => {
      const locationMatch = hotel.location?.toLowerCase().includes(loc);
      if (!locationMatch) return false;

      const hotelRooms = this.rooms.filter(room => room.hotelID === hotel.hotelID);

      const hasAvailableRoom = hotelRooms.some(room => {
        const typeMatch = this.roomType
          ? room.type?.toLowerCase() === this.roomType.toLowerCase()
          : true;
        if (!typeMatch) return false;

        if (this.checkInDate && this.checkOutDate) {
          const checkIn = new Date(this.checkInDate).getTime();
          const checkOut = new Date(this.checkOutDate).getTime();

          const bookings = this.bookings.filter(b => b.roomID === room.roomID);
          const isBooked = bookings.some(b => {
            const bCheckIn = new Date(b.checkInDate).getTime();
            const bCheckOut = new Date(b.checkOutDate).getTime();
            return (
              (checkIn >= bCheckIn && checkIn < bCheckOut) ||
              (checkOut > bCheckIn && checkOut <= bCheckOut) ||
              (checkIn <= bCheckIn && checkOut >= bCheckOut)
            );
          });

          return !isBooked;
        }

        return true;
      });

      return hasAvailableRoom;
    });

    if (this.filteredHotels.length === 1) {
      this.selectedHotel = this.filteredHotels[0];
      this.hotelCheckInDate = this.checkInDate;
      this.hotelCheckOutDate = this.checkOutDate;
      this.availableRooms = this.getRoomsForSelectedHotel();
    } else {
      this.selectedHotel = null;
      this.availableRooms = [];
    }
  }

  viewRooms(hotel: any): void {
    if (!this.checkInDate || !this.checkOutDate) {
      this.showToast('Please select check-in and check-out dates.', 'danger');
      return;
    }

    this.selectedHotel = hotel;
    this.hotelCheckInDate = this.checkInDate;
    this.hotelCheckOutDate = this.checkOutDate;
    this.availableRooms = this.getRoomsForSelectedHotel();
    this.otherHotelsStartIndex = 0;
  }

  getRoomsForSelectedHotel(): any[] {
    if (!this.selectedHotel) return [];

    const hotelRooms = this.rooms.filter(r => r.hotelID === this.selectedHotel.hotelID);

    return hotelRooms.filter(room => {
      const typeMatch = this.roomType
        ? room.type?.toLowerCase() === this.roomType.toLowerCase()
        : true;

      if (!typeMatch) return false;

      if (this.hotelCheckInDate && this.hotelCheckOutDate) {
        const checkIn = new Date(this.hotelCheckInDate).getTime();
        const checkOut = new Date(this.hotelCheckOutDate).getTime();

        const bookedRooms = this.bookings.filter(b => b.roomID === room.roomID);
        const isBooked = bookedRooms.some(b => {
          const bCheckIn = new Date(b.checkInDate).getTime();
          const bCheckOut = new Date(b.checkOutDate).getTime();
          return (
            (checkIn >= bCheckIn && checkIn < bCheckOut) ||
            (checkOut > bCheckIn && checkOut <= bCheckOut) ||
            (checkIn <= bCheckIn && checkOut >= bCheckOut)
          );
        });

        return !isBooked;
      }

      return true;
    });
  }

  filterHotelRooms(): void {
    this.availableRooms = this.getRoomsForSelectedHotel();
  }

  bookRoom(roomId: number): void {
    if (!this.hotelCheckInDate || !this.hotelCheckOutDate) {
      this.showToast('Please select dates before booking.', 'danger');
      return;
    }

    const room = this.availableRooms.find(r => r.roomID === roomId);
    if (!room) {
      this.showToast('Room not available.', 'danger');
      return;
    }

    const token = localStorage.getItem("authToken");
    const user = token ? this.authService.decodeToken(token) : null;
    const data = {
      userID: user?.userId,
      roomId,
      checkInDate: this.hotelCheckInDate,
      checkOutDate: this.hotelCheckOutDate
    };
    console.log(data);

    this.axiosService
      .request('POST', 'http://localhost:8084/users/booking/book', data)
      .then((res) => {
        this.showToast(`Room ${roomId} booked successfully!`, 'success');
        console.log(`Room ${roomId} booking confirmed.`);

        localStorage.setItem("Bookinginfo", JSON.stringify(res.data));

        this.router.navigate(['/payment'])
      })
      .catch(error => {
        console.error('Booking failed:', error.message);
        this.showToast('Room booking failed. Try again later.', 'danger');
      });

  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }

  openModal(index: number): void {
    this.currentIndex = index;
    this.modalVisible = true;
  }
  handleModalClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (target.classList.contains('nav-arrow')) {
      return;
    }

    this.closeModal();
  }

  closeModal(): void {
    this.modalVisible = false;
  }

  prevImage(): void {
    if (!this.selectedHotel?.images?.length) return;
    const length = this.selectedHotel.images.length;
    this.currentIndex = (this.currentIndex - 1 + length) % length;
  }

  nextImage(): void {
    if (!this.selectedHotel?.images?.length) return;
    const length = this.selectedHotel.images.length;
    this.currentIndex = (this.currentIndex + 1) % length;
  }

  handleTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  handleTouchEnd(event: TouchEvent): void {
    const touchEndX = event.changedTouches[0].screenX;
    const deltaX = touchEndX - this.touchStartX;

    if (!this.modalVisible || Math.abs(deltaX) < 40) return;

    deltaX > 0 ? this.prevImage() : this.nextImage();
  }

  @HostListener('window:resize')
  onResize(): void {
    const width = window.innerWidth;
    if (width < 576) {
      this.carouselItemsPerPage = 1;
    } else if (width < 768) {
      this.carouselItemsPerPage = 2;
    } else if (width < 992) {
      this.carouselItemsPerPage = 3;
    } else {
      this.carouselItemsPerPage = 4;
    }
  }
  handleKeyDown(event: KeyboardEvent): void {
    if (!this.modalVisible) return;

    switch (event.key) {
      case 'ArrowRight':
        this.nextImage();
        break;
      case 'ArrowLeft':
        this.prevImage();
        break;
      case 'Escape':
        this.closeModal();
        break;
    }
  }

  nextOtherHotels(): void {
    const totalItems = this.allOtherHotels.length;
    const maxStartIndex = totalItems - this.carouselItemsPerPage;

    if (this.otherHotelsStartIndex < maxStartIndex) {
      this.otherHotelsStartIndex += this.carouselItemsPerPage;
      if (this.otherHotelsStartIndex > maxStartIndex) {
        this.otherHotelsStartIndex = maxStartIndex;
      }
    } else {
      this.otherHotelsStartIndex = 0;
    }
  }

  prevOtherHotels(): void {
    if (this.otherHotelsStartIndex > 0) {
      this.otherHotelsStartIndex -= this.carouselItemsPerPage;
      if (this.otherHotelsStartIndex < 0) {
        this.otherHotelsStartIndex = 0;
      }
    } else {
      const totalItems = this.allOtherHotels.length;
      this.otherHotelsStartIndex = Math.max(0, totalItems - this.carouselItemsPerPage);
    }
  }
}
