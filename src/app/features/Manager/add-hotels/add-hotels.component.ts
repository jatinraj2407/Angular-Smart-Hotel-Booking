import { Component, OnInit } from '@angular/core'; // Added OnInit for consistency, though not strictly required by your current usage
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AxiosService } from '../../../core/axios/axios.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

interface Hotel {
  name: string;
  location: string;
  managerID: number;
  amenities: string;
  rating: number;
  hotelID: number;
  imageUrl?: string;
}

@Component({
  selector: 'app-add-hotels',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-hotels.component.html',
  styleUrls: ['./add-hotels.component.scss']
})
export class AddHotelsComponent implements OnInit { // Implemented OnInit
  tokens!: string;
  Hotels: Hotel[] = [];
  searchTerm: string = '';
  toastMessage = '';
  toastType: 'success' | 'danger' = 'success';
  showSidebar = false;
  editingHotelID: number | null = null;
  currentManagerID: number = 0;

  imageList: string[] = [
    'https://4.bp.blogspot.com/-z67SeM09Qas/Tyg9YtMPLVI/AAAAAAAABac/JZ21nDXRBgc/s1600/top+beautiful+hotel+in+the+world.jpg',
    'https://tse1.mm.bing.net/th/id/OIP.NxNTmq-luTmSQ4JYxQFJogHaEK?rs=1&pid=ImgDetMain&o=7&rm=3',
    'https://media.cntraveller.in/wp-content/uploads/2017/02/4-fairmont-jaipur.jpg',
    'https://digital.ihg.com/is/image/ihg/intercontinental-bucharest-8005817124-2x1',
    'https://www.welgrowgroup.com/img.php?file=welgrowgroupuploadsNew/hotel/images/pkg_153000856252_1.jpg'
  ];

  constructor(private axiosService: AxiosService, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const token = localStorage.getItem("authToken");
    this.tokens = token || "";
    const role = this.authService.getCurrentRole();
    this.currentManagerID = this.authService.decodeToken(this.tokens).userId;
    if (role !== 'MANAGER') {
      this.router.navigate(['/login']);
    } else {
      this.loadHotels();
    }
  }

  getCurrentRole(): string {
    const token = localStorage.getItem('authToken');
    return token ? JSON.parse(atob(token.split('.')[1]))?.role || '' : '';
  }

  loadHotels(): void {
    this.axiosService
      .request('GET', 'http://localhost:8082/Manager/hotels', {})
      .then(res => {
        this.Hotels = res.data.map((hotel: Hotel, index: number) => ({
          ...hotel,
          imageUrl: hotel.imageUrl || this.imageList[index % this.imageList.length]
        }));
      })
      .catch(() => this.showToast('Failed to load hotels', 'danger'));
  }

  newHotel: Hotel = {
    name: '',
    location: '',
    managerID: 0,
    amenities: '',
    rating: 0,
    hotelID: 0
  };

  openSidebar(): void {
    this.showSidebar = true;
  }

  closeSidebar(): void {
    this.showSidebar = false;
    this.editingHotelID = null;
    this.resetForm();
  }

  editHotel(hotel: Hotel): void {
    if (hotel.managerID !== this.currentManagerID) {
      this.showToast("You can only edit your own hotels.", "danger");
      return;
    }
    this.newHotel = { ...hotel };
    this.editingHotelID = hotel.hotelID;
    this.openSidebar();
  }

  deleteHotel(id: number): void {
    const hotel = this.Hotels.find(h => h.hotelID === id);
    if (!hotel || hotel.managerID !== this.currentManagerID) {
      this.showToast("You can only delete your own hotels.", "danger");
      return;
    }

    if (!confirm('Are you sure you want to delete this hotel?')) return;

    this.axiosService
      .request('DELETE', `http://localhost:8082/Manager/hotels/delete/${id}`, {})
      .then(() => {
        this.showToast('Hotel deleted successfully!', 'success');
        this.loadHotels();
      })
      .catch(() => this.showToast('Failed to delete hotel', 'danger'));
  }

  addHotel(): void {
    const payload: Hotel = {
      ...this.newHotel,
      imageUrl: this.imageList[this.Hotels.length % this.imageList.length]
    };

    if (this.editingHotelID) {
      this.axiosService
        .request('PUT', `http://localhost:8082/Manager/hotels/update/${this.editingHotelID}`, payload)
        .then(() => {
          this.showToast('Hotel updated successfully!', 'success');
          this.loadHotels();
          this.closeSidebar();
        })
        .catch(() => this.showToast('Failed to update hotel', 'danger'));
    } else {
      payload.managerID = this.authService.decodeToken(this.tokens).userId;
      this.axiosService
        .request('POST', 'http://localhost:8082/Manager/hotels/add', payload)
        .then(() => {
          this.showToast('Hotel added successfully!', 'success');
          this.loadHotels();
          this.closeSidebar();
        })
        .catch(() => this.showToast('Failed to add hotel', 'danger'));
    }
  }

  resetForm(): void {
    this.newHotel = {
      name: '',
      location: '',
      managerID: 0,
      amenities: '',
      rating: 0,
      hotelID: 0
    };
  }

  filteredHotels(): Hotel[] {
    if (!this.searchTerm.trim()) return this.Hotels;
    const term = this.searchTerm.trim().toLowerCase();
    return this.Hotels.filter(hotel =>
      hotel.name.toLowerCase().includes(term) ||
      hotel.location.toLowerCase().includes(term) ||
      hotel.amenities.toLowerCase().includes(term)
    );
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }
}
