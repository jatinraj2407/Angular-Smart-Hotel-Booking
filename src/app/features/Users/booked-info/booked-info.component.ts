import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AxiosService } from '../../../core/axios/axios.service';

@Component({
  selector: 'app-booked-info',
  standalone: true,
  templateUrl: './booked-info.component.html',
  styleUrls: ['./booked-info.component.scss'],
  imports: [CommonModule, RouterModule]
})
export class BookedInfoComponent implements OnInit {
  bookingInfo: any = null;
  toastMessage = '';
  toastType: 'success' | 'danger' | 'warning' | 'info' = 'success';

  constructor(private axiosService: AxiosService) {}

  ngOnInit(): void {
    const storedData = localStorage.getItem('Bookinginfo');
    if (storedData) {
      try {
        this.bookingInfo = JSON.parse(storedData);
        console.log('Booking info loaded:', this.bookingInfo);
        this.bookingInfoFetch(this.bookingInfo.bookingID);
      } catch (error) {
        console.error('Error parsing booking info from localStorage:', error);
      }
    }
  }

  bookingInfoFetch(id: number) {
    this.axiosService.request(
      'GET',
      `http://localhost:8084/users/booking/${id}`,
      {}
    )
    .then(res => {
      console.log(res);
      this.bookingInfo = res.data;
    })
    .catch(err => console.log(err));
  }

  cancelBooking(id: number) {
    this.axiosService.request(
      'DELETE',
      `http://localhost:8084/users/booking/cancel/${id}`,
      {}
    )
    .then(res => {
      console.log(res);
      this.showToast('Booking cancelled successfully!', 'success');
    })
    .catch(err => {
      console.log(err.message);
      this.showToast('Failed to cancel booking', 'danger');
    });
  }

  showToast(message: string, type: 'success' | 'danger' | 'warning' | 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 4000);
  }

    calculateNights(): number {
    if (!this.bookingInfo?.checkInDate || !this.bookingInfo?.checkOutDate) {
      return 1;
    }

    const checkIn = new Date(this.bookingInfo.checkInDate);
    const checkOut = new Date(this.bookingInfo.checkOutDate);
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    return daysDiff > 0 ? daysDiff : 1;
  }

    getStatusTitle(): string {
    if (!this.bookingInfo?.status) return 'Booking Status';

    const status = this.bookingInfo.status.toUpperCase();
    switch (status) {
      case 'BOOKED':
        return 'Reservation Confirmed';
      case 'PENDING':
        return 'Reservation Pending';
      case 'CANCELLED':
        return 'Reservation Cancelled';
      default:
        return `Reservation ${this.bookingInfo.status}`;
    }
  }

  getStatusSubtitle(): string {
    if (!this.bookingInfo?.status) return 'Booking Number';

    const status = this.bookingInfo.status.toUpperCase();
    switch (status) {
      case 'BOOKED':
        return 'Confirmation Number';
      case 'PENDING':
        return 'Reference Number';
      case 'CANCELLED':
        return 'Cancellation Number';
      default:
        return 'Booking Number';
    }
  }

  canCancelBooking(): boolean {
    if (!this.bookingInfo?.status) return false;

    const status = this.bookingInfo.status.toUpperCase();
    // Allow cancellation for booked or pending bookings only
    return ['BOOKED', 'PENDING'].includes(status);
  }

  isCancelledBooking(): boolean {
    if (!this.bookingInfo?.status) return false;

    const status = this.bookingInfo.status.toUpperCase();
    return status === 'CANCELLED';
  }

  downloadReceipt(): void {
    if (!this.bookingInfo) {
      this.showToast('No booking information available', 'danger');
      return;
    }

    // Create receipt content
    const receiptContent = this.generateReceiptContent();

    // Create blob and download
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hotel-receipt-${this.bookingInfo.bookingID}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    this.showToast('Receipt downloaded successfully', 'success');
  }

  private generateReceiptContent(): string {
    const nights = this.calculateNights();
    const checkIn = new Date(this.bookingInfo.checkInDate).toLocaleDateString();
    const checkOut = new Date(this.bookingInfo.checkOutDate).toLocaleDateString();

    return `
═══════════════════════════════════════
           HOTEL BOOKING RECEIPT
═══════════════════════════════════════

Confirmation Number: ${this.bookingInfo.bookingID}
Guest ID: ${this.bookingInfo.userID}
Room Number: ${this.bookingInfo.roomId}
Payment ID: ${this.bookingInfo.paymentID}
Status: ${this.bookingInfo.status}

STAY DETAILS
───────────────────────────────────────
Check-in:  ${checkIn} at 3:00 PM
Check-out: ${checkOut} at 11:00 AM
Duration:  ${nights} night${nights > 1 ? 's' : ''}

IMPORTANT INFORMATION
───────────────────────────────────────
• Valid photo ID required at check-in
• Cancellation policy: 24 hours prior to arrival
• Concierge services available 24/7

Generated on: ${new Date().toLocaleString()}

Thank you for choosing our hotel!
═══════════════════════════════════════
    `.trim();
  }
}
