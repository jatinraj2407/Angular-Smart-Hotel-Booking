import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { AxiosService } from '../../../core/axios/axios.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-payment-history',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './payment-history.component.html',
  styleUrl: './payment-history.component.scss'
})
export class PaymentHistoryComponent implements OnInit {

  toastMessage = '';
  toastType: 'success' | 'danger' | 'warning' | 'info' = 'success';
  paymentList: any[] = [];
  filteredPayments: any[] = [];

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 6;
  totalPages: number = 1;

  // Filter properties
  searchTerm: string = '';
  statusFilter: string = '';
  methodFilter: string = '';
  sortBy: string = 'date-desc';

  constructor(
    private axiosService: AxiosService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.showToast('User not authenticated.', 'danger');
      return;
    }

    try {
      const { userId } = this.authService.decodeToken(token);
      this.loadPaymentHistory(userId);
    } catch (error) {
      console.error('Token decoding failed:', error);
      this.showToast('Invalid token. Unable to fetch payments.', 'danger');
    }
  }

  private loadPaymentHistory(userId: number): void {
    const url = `http://localhost:8085/users/payment/user/${userId}`;
    this.axiosService
      .request('GET', url, {})
      .then(res => {
        this.paymentList = res.data;
        this.applyFiltersAndSort();
        console.log('Payment History:', res.data);
      })
      .catch(err => {
        console.error('Payment history fetch error:', err);
        this.showToast('Failed to load payment history', 'danger');
      });
  }

  private showToast(message: string, type: 'success' | 'danger' | 'warning' | 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 3000);
  }

  // Utility Methods
  getPaymentMethodDisplay(method: string): string {
    const methodMap: { [key: string]: string } = {
      'CARD': 'Credit/Debit Card',
      'UPI': 'UPI Payment',
      'WALLET': 'Digital Wallet',
      'BANK_TRANSFER': 'Bank Transfer'
    };
    return methodMap[method] || method;
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  // Action Methods
  downloadReceipt(payment: any): void {
    const receiptContent = this.generateReceiptContent(payment);
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payment-receipt-${payment.bookingId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    this.showToast('Receipt downloaded successfully', 'success');
  }

  viewDetails(payment: any): void {
    // Navigate to payment details or show modal
    console.log('View payment details:', payment);
    this.showToast('Payment details viewed', 'info');
  }

  retryPayment(payment: any): void {
    // Implement retry payment logic
    console.log('Retry payment:', payment);
    this.showToast('Redirecting to payment gateway...', 'info');
  }

  private generateReceiptContent(payment: any): string {
    return `
═══════════════════════════════════════
           PAYMENT RECEIPT
═══════════════════════════════════════

Booking ID: ${payment.bookingId}
Transaction ID: ${payment.transactionId || 'N/A'}
Amount: ${payment.currency} ${this.formatAmount(payment.amount)}
Payment Method: ${this.getPaymentMethodDisplay(payment.paymentMethod)}
Status: ${payment.status}
Date: ${payment.paymentDate ? new Date(payment.paymentDate).toLocaleString() : 'N/A'}

PAYMENT DETAILS
───────────────────────────────────────
Currency: ${payment.currency}
Amount Paid: ${this.formatAmount(payment.amount)}
Payment Gateway: ${payment.paymentMethod}

Generated on: ${new Date().toLocaleString()}

Thank you for your payment!
═══════════════════════════════════════
    `.trim();
  }

  // Filtering and Search Methods
  applyFiltersAndSort(): void {
    let filtered = [...this.paymentList];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(payment =>
        payment.bookingId.toString().includes(search) ||
        payment.amount.toString().includes(search) ||
        (payment.transactionId && payment.transactionId.toLowerCase().includes(search))
      );
    }

    // Apply status filter
    if (this.statusFilter) {
      filtered = filtered.filter(payment =>
        payment.status === this.statusFilter
      );
    }

    // Apply method filter
    if (this.methodFilter) {
      filtered = filtered.filter(payment =>
        payment.paymentMethod === this.methodFilter
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'date-asc':
          return new Date(a.paymentDate || 0).getTime() - new Date(b.paymentDate || 0).getTime();
        case 'date-desc':
          return new Date(b.paymentDate || 0).getTime() - new Date(a.paymentDate || 0).getTime();
        case 'amount-asc':
          return a.amount - b.amount;
        case 'amount-desc':
          return b.amount - a.amount;
        default:
          return new Date(b.paymentDate || 0).getTime() - new Date(a.paymentDate || 0).getTime();
      }
    });

    this.filteredPayments = filtered;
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
    this.methodFilter = '';
    this.sortBy = 'date-desc';
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  hasFilters(): boolean {
    return this.searchTerm.trim() !== '' || this.statusFilter !== '' || this.methodFilter !== '';
  }

  // Pagination Methods
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredPayments.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  getDisplayedPayments(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredPayments.slice(startIndex, endIndex);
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
