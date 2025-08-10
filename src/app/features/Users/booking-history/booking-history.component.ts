import { Component } from '@angular/core';
import { AxiosService } from '../../../core/axios/axios.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';


@Component({
  selector: 'app-booking-history',
  standalone: true,
  templateUrl: './booking-history.component.html',
  styleUrls: ['./booking-history.component.scss'],
  imports: [CommonModule, FormsModule, RouterModule]
})
export class BookingHistoryComponent {
  bookings: any[] = [];
  filteredBookings: any[] = [];
  userName: string = 'Guest User';
  rating: number = 0;
  comment: string = '';
  showReviewModal: boolean = false;
  selectedBookingId: number | null = null;
  userId: number | null = null;

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 6;
  totalPages: number = 1;

  // Filter properties
  searchTerm: string = '';
  statusFilter: string = '';
  sortBy: string = 'date-desc';

  constructor(private axiosService: AxiosService, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.userName = payload.name || 'Guest User';
        this.userId = payload.userId;
        this.loadBookingHistory(payload.userId);
      } catch (error) {
        console.error('Failed to decode token:', error);
      }
    }
  }

  paymentNavigator(e:any){
    localStorage.setItem("Bookinginfo",JSON.stringify(e))
    this.router.navigate(['/bookedInfo'])
  }

  loadBookingHistory(userId: number): void {
    console.log(userId);
    this.axiosService
      .request('GET', `http://localhost:8084/users/booking/history/${userId}`, {})
      .then((res) => {
        let rawBookings = Array.isArray(res.data) ? res.data : [res.data];
        console.log(res.data)
        this.bookings = rawBookings.sort((a :any, b:any) => {
          const dateA = new Date(a.checkOutDate || a.checkInDate).getTime();
          const dateB = new Date(b.checkOutDate || b.checkInDate).getTime();
          return dateB - dateA; // Descending
        });
        this.applyFiltersAndSort();
      })
      .catch((err) => {
        console.error('Error fetching booking history:', err);
      });
  }


  isPendingBooking(checkInDate: string, status: string): boolean {
    return new Date(checkInDate) > new Date() && status === 'PENDING';
  }


  isEligibleForReview(checkOutDate: string): boolean {
    return new Date(checkOutDate) < new Date();
  }

  payNow(bookingId:{}): void {
    console.log('Redirecting to payment for booking ID:', bookingId);
    localStorage.setItem("Bookinginfo",JSON.stringify(bookingId))
    this.router.navigate(['/payment'])
  }

  openReviewModal(bookingId: number): void {
    console.log('Opening review modal for booking:', bookingId);
    this.selectedBookingId = bookingId;
    this.showReviewModal = true;
    this.rating = 0;
    this.comment = '';
    console.log('Rating initialized to:', this.rating);
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.selectedBookingId = null;
  }

  submitReview(rating: number, comment: string): void {
    if (!rating || !comment.trim()) {
      alert('Please provide both rating and comment.');
      return;
    }

    if (!this.selectedBookingId || !this.userId) {
      alert('Missing booking or user information.');
      return;
    }

    const reviewData = {
      userId: this.userId,
      bookingId: this.selectedBookingId,
      rating: Number(rating),
      comment: comment.trim()
    };

    console.log('Submitting review:', reviewData);

    this.axiosService
      .request('POST', 'http://localhost:8088/Reviews/saveReview', reviewData)
      .then((res) => {
        console.log('Review submitted successfully:', res);
        alert('Thank you for your review!');
        this.closeReviewModal();
      })
      .catch((err) => {
        console.error('Failed to submit review:', err);
        alert('Failed to submit review. Please try again.');
      });
  }

  calculateNights(checkInDate: string, checkOutDate: string): number {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff > 0 ? daysDiff : 1;
  }

  setRating(rating: number): void {
    console.log('Setting rating to:', rating);
    this.rating = rating;
    console.log('Rating updated to:', this.rating);
  }

    onRatingInputChange(): void {
    console.log('Rating input validation triggered, current value:', this.rating);

    // Ensure rating is a valid number between 1-5
    if (this.rating !== null && this.rating !== undefined) {
      if (this.rating < 1) {
        this.rating = 1;
      } else if (this.rating > 5) {
        this.rating = 5;
      } else if (isNaN(this.rating)) {
        this.rating = 1;
      } else {
        // Round to nearest integer
        this.rating = Math.round(this.rating);
      }
    }

    console.log('Final rating after validation:', this.rating);
  }

  getRatingText(): string {
    switch (this.rating) {
      case 1: return 'Poor';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Very Good';
      case 5: return 'Excellent';
      default: return 'Select a rating';
    }
  }

  // Filtering and Search Methods
  applyFiltersAndSort(): void {
    let filtered = [...this.bookings];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(booking =>
        booking.bookingID.toString().includes(search) ||
        booking.roomId.toString().includes(search)
      );
    }

    // Apply status filter
    if (this.statusFilter) {
      filtered = filtered.filter(booking =>
        booking.status.toUpperCase() === this.statusFilter
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'date-asc':
          return new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime();
        case 'date-desc':
          return new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime();
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime();
      }
    });

    this.filteredBookings = filtered;
    this.updatePagination();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  onSortChange(): void {
    this.applyFiltersAndSort();
  }

  clearAllFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.sortBy = 'date-desc';
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  hasFilters(): boolean {
    return this.searchTerm.trim() !== '' || this.statusFilter !== '';
  }

  // Pagination Methods
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredBookings.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  getDisplayedBookings(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredBookings.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  getVisiblePages(): number[] {
    const maxVisible = 5;
    const pages: number[] = [];

    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
      const end = Math.min(this.totalPages, start + maxVisible - 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  }
}
