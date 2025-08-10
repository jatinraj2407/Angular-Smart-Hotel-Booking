import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AxiosService } from '../../../core/axios/axios.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule],
})
export class PaymentComponent implements OnInit {
  Math = Math; // Make Math available in template
  paymentPayload = {
    bookingId: 0,
    amount: 0,
    paymentMethod: 'CARD',
    useLoyaltyPoints: false,
    status: 'SUCCESS',
    userId: 0,
    currency: 0,
  };

  originalINRAmount = 0;
  selectedCurrency: any;
  bookingDetails: any = null;
  toastMessage = '';
  convertedOriginalAmount = 0;
  finalPrice = 0;
  cfinalPrice = 0;
  toastType = '';
  loyaltyPoints = 0;
  isLoyaltyServiceAvailable = true;
  isFormPrefilled = false;
  userId!: number;
  days = 1;

  loyalty = {
    userID: this.paymentPayload.userId,
    PointsBalance: 0,
    LastUpdated: new Date(),
    currency: 'INR',
    finalAmount: 0,
  };

  currencies = [
    { code: 'INR', symbol: '₹', rate: 1 },
    { code: 'USD', symbol: '$', rate: 0.012 },
    { code: 'EUR', symbol: '€', rate: 0.011 },
    { code: 'GBP', symbol: '£', rate: 0.0095 },
    { code: 'JPY', symbol: '¥', rate: 1.65 },
    { code: 'AUD', symbol: 'A$', rate: 0.018 },
    { code: 'CAD', symbol: 'CA', rate: 0.016 },
    { code: 'CHF', symbol: 'Fr.', rate: 0.011 },
    { code: 'SGD', symbol: 'S$', rate: 0.016 },
    { code: 'CNY', symbol: '¥', rate: 0.088 },
  ];

  constructor(
    private axiosService: AxiosService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.fetchLoyaltyPoints(payload.userId);
      this.paymentPayload.userId = payload.userId;
    }

    this.loadBookingDetails();
    const savedPayment = localStorage.getItem('Bookinginfo');
    this.selectedCurrency = this.currencies[0];

    if (savedPayment) {
      const parsed = JSON.parse(savedPayment);
      this.paymentPayload.bookingId = parsed.bookingID || 0;
      this.selectedCurrency = parsed.selectedCurrency || this.currencies[0];
      this.paymentPayload.paymentMethod = parsed.paymentMethod || 'CARD';
      this.paymentPayload.useLoyaltyPoints = parsed.useLoyaltyPoints || false;
      // Fix: Set currency code instead of entire currency object
      this.paymentPayload.currency = this.selectedCurrency?.code || 'INR';
      this.isFormPrefilled = true;

      this.loadRoomPrices(parsed.roomId);
      this.getDaysBetweenDates(parsed.checkInDate, parsed.checkOutDate);
    }

    // Force recalculation after a short delay to ensure all data is loaded
    setTimeout(() => {
      console.log('Initial calculation after timeout');
      this.forceRecalculation();
    }, 1000);
  }

  getDaysBetweenDates(dateString1: string, dateString2: string): void {
    const date1 = new Date(dateString1);
    const date2 = new Date(dateString2);
    const timeDifference = Math.abs(date2.getTime() - date1.getTime());
    const millisecondsInADay = 1000 * 60 * 60 * 24;
    this.days = Math.ceil(timeDifference / millisecondsInADay);
  }

  loadBookingDetails(): void {
    const bookingRaw = localStorage.getItem('Bookinginfo');
    if (bookingRaw) {
      this.bookingDetails = JSON.parse(bookingRaw);
    }
  }

  fetchLoyaltyPoints(id: number): void {
    const url = `http://localhost:8086/user/loyality/user/${id}`;
    this.axiosService
      .request('GET', url, {})
      .then((res) => {
        this.loyaltyPoints = Number(res.data.pointsBalance || 0);
        this.isLoyaltyServiceAvailable = true;
        console.log('Loyalty points fetched successfully:', this.loyaltyPoints);
        this.updatePaymentCalculation();
      })
      .catch((err) => {
        console.warn('Failed to fetch loyalty points:', err.message);
        console.warn('Payment will continue without loyalty points functionality');
        this.loyaltyPoints = 0;
        this.isLoyaltyServiceAvailable = false;
        // Disable loyalty points checkbox if service is unavailable
        this.paymentPayload.useLoyaltyPoints = false;
        this.updatePaymentCalculation();
      });
  }

  loadRoomPrices(id: number): void {
    const url = `http://localhost:8083/Manager/rooms/${id}`;
    this.axiosService
      .request('GET', url, {})
      .then((res) => {
        this.originalINRAmount = Number(res.data.price || 0);
        console.log('Room price loaded:', this.originalINRAmount);
        this.updatePaymentCalculation();
      })
      .catch((err) => console.error('Room price fetch error:', err));
  }

  forceRecalculation(): void {
    console.log('Force recalculation called');
    console.log('Current state:', {
      originalINRAmount: this.originalINRAmount,
      loyaltyPoints: this.loyaltyPoints,
      selectedCurrency: this.selectedCurrency,
      useLoyaltyPoints: this.paymentPayload.useLoyaltyPoints,
      days: this.days
    });
    this.updatePaymentCalculation();
  }

  updatePaymentCalculation(): void {
    const rate = Number(this.selectedCurrency?.rate || 1);
    const inrAmount = Number(this.originalINRAmount || 0);
    const loyalty = Number(this.loyaltyPoints || 0);
    const totalDays = Number(this.days || 1);

    console.log('=== STEP BY STEP CALCULATION ===');
    console.log('STEP 1 - Input values:');
    console.log('  originalINRAmount:', inrAmount);
    console.log('  days:', totalDays);
    console.log('  loyaltyPoints:', loyalty);
    console.log('  selectedCurrency.rate:', rate);
    console.log('  useLoyaltyPoints:', this.paymentPayload.useLoyaltyPoints);

    // 1. Calculate total amount for all days in INR
    const totalINRAmount = inrAmount * totalDays;
    console.log('STEP 2 - Total INR calculation:');
    console.log('  totalINRAmount = inrAmount * totalDays =', inrAmount, '*', totalDays, '=', totalINRAmount);

    // 2. Loyalty points should be used in INR, not converted by currency rate
    const loyaltyDeductionINR = this.paymentPayload.useLoyaltyPoints ? Math.min(loyalty, totalINRAmount) : 0;
    console.log('STEP 3 - Loyalty deduction:');
    console.log('  loyaltyDeductionINR =', loyaltyDeductionINR);
    console.log('  Math.min(loyalty, totalINRAmount) = Math.min(', loyalty, ',', totalINRAmount, ') =', Math.min(loyalty, totalINRAmount));

    // 3. Final INR after loyalty
    let finalINR = totalINRAmount - loyaltyDeductionINR;
    console.log('STEP 4 - Final INR before defensive check:');
    console.log('  finalINR = totalINRAmount - loyaltyDeductionINR =', totalINRAmount, '-', loyaltyDeductionINR, '=', finalINR);

    if (finalINR < 0) {
      console.log('  WARNING: finalINR was negative, setting to 0');
      finalINR = 0; // Defensive: never negative
    }
    console.log('  finalINR after defensive check:', finalINR);

    // 4. Convert final INR to selected currency
    this.cfinalPrice = finalINR * rate;
    console.log('STEP 5 - Currency conversion:');
    console.log('  cfinalPrice = finalINR * rate =', finalINR, '*', rate, '=', this.cfinalPrice);

    this.convertedOriginalAmount = totalINRAmount * rate; // for display only
    console.log('  convertedOriginalAmount =', this.convertedOriginalAmount);

    // Defensive: never negative
    this.cfinalPrice = Math.max(0, this.cfinalPrice);
    console.log('STEP 6 - Final defensive check:');
    console.log('  cfinalPrice after Math.max(0, cfinalPrice):', this.cfinalPrice);

    // Update loyalty object with correct user ID, remaining points, currency, and final discounted amount
    this.loyalty.userID = this.paymentPayload.userId;
    this.loyalty.PointsBalance = this.paymentPayload.useLoyaltyPoints ?
      Math.max(0, loyalty - loyaltyDeductionINR) : loyalty;
    this.loyalty.LastUpdated = new Date();
    this.loyalty.currency = this.selectedCurrency?.code || 'INR';
    this.loyalty.finalAmount = this.cfinalPrice;

    // Set the final amount to be stored in database
    this.paymentPayload.amount = this.cfinalPrice;
    this.paymentPayload.currency = this.selectedCurrency?.code || 'INR';

    console.log('STEP 7 - Final assignment:');
    console.log('  paymentPayload.amount =', this.paymentPayload.amount);
    console.log('  paymentPayload.currency =', this.paymentPayload.currency);
    console.log('===================================');
  }

  onCurrencyChange(): void {
    console.log('Currency changed to:', this.selectedCurrency?.code, 'Rate:', this.selectedCurrency?.rate);
    this.updatePaymentCalculation();
  }

  onINRAmountChange(): void {
    this.updatePaymentCalculation();
  }

  onLoyaltyUpdate(): void {
    console.log('Loyalty checkbox changed. Current value:', this.paymentPayload.useLoyaltyPoints);
    console.log('Loyalty points available:', this.loyaltyPoints);
    this.updatePaymentCalculation();
  }

  onDaysChange(): void {
    this.updatePaymentCalculation();
  }

  getLoyaltyDiscount(): number {
    if (!this.paymentPayload.useLoyaltyPoints) return 0;
    const totalINRAmount = this.originalINRAmount * this.days;
    const loyaltyDeductionINR = Math.min(this.loyaltyPoints, totalINRAmount);
    const result = loyaltyDeductionINR * this.selectedCurrency.rate;
    console.log('getLoyaltyDiscount() called:', {
      useLoyalty: this.paymentPayload.useLoyaltyPoints,
      totalINRAmount,
      loyaltyPoints: this.loyaltyPoints,
      loyaltyDeductionINR,
      currencyRate: this.selectedCurrency.rate,
      result
    });
    return result;
  }

  saveRloyalty(): void {
    // Only save loyalty data if loyalty points are being used
    if (this.paymentPayload.useLoyaltyPoints && this.loyalty.PointsBalance >= 0) {
      // Log the payload and headers for debugging
      console.log('Sending loyalty update:', this.loyalty);
      const token = localStorage.getItem('authToken');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      console.log('Request headers:', headers);
      this.axiosService
        .request('POST', `http://localhost:8086/user/loyality/add`, this.loyalty)
        .then((res) => {
          console.log('Loyalty points updated successfully:', res);
        })
        .catch((err) => {
          console.warn('Failed to update loyalty points:', err.message);
          console.warn('Payment will continue but loyalty points may not be updated');
        });
    }
  }

  submitPayment(): void {
    console.log('=== SUBMIT PAYMENT DEBUG ===');
    console.log('Payment payload before submission:', this.paymentPayload);
    console.log('Final price (cfinalPrice):', this.cfinalPrice);
    console.log('Amount to be stored:', this.paymentPayload.amount);
    console.log('Use loyalty points:', this.paymentPayload.useLoyaltyPoints);
    console.log('Loyalty points available:', this.loyaltyPoints);
    console.log('Selected currency:', this.selectedCurrency);
    console.log('============================');

    // Validate that amount is not 0 when it should have a value
    if (this.paymentPayload.amount <= 0 && this.originalINRAmount > 0) {
      console.error('ERROR: Payment amount is 0 or negative when it should have a value!');
      console.error('This might indicate a calculation error.');
      this.toastMessage = 'Error: Invalid payment amount. Please check the calculation.';
      this.toastType = 'error';
      return;
    }

    localStorage.setItem(
      'paymentInfo',
      JSON.stringify({
        bookingId: this.paymentPayload.bookingId,
        originalINRAmount: this.originalINRAmount,
        selectedCurrency: this.selectedCurrency,
        amount: this.paymentPayload.amount,
        paymentMethod: this.paymentPayload.paymentMethod,
        useLoyaltyPoints: this.paymentPayload.useLoyaltyPoints,
      })
    );

    console.log('Submitting payment with amount:', this.paymentPayload.amount);
    console.log('FINAL VERIFICATION - Payload being sent to backend:', JSON.stringify(this.paymentPayload, null, 2));

    this.axiosService
      .request('POST', `http://localhost:8085/users/payment`, this.paymentPayload)
      .then((res) => {
        console.log('Payment submitted successfully:', res);
        this.saveRloyalty();
        this.saveRedemptionHistory();
        this.toastMessage = 'Payment submitted successfully!';
        this.toastType = 'success';
        this.router.navigate(['/bookedInfo']);
      })
      .catch((err) => {
        console.error('Payment submission failed:', err);
        this.toastMessage = `Payment failed: ${err.message || 'Unknown error'}`;
        this.toastType = 'error';
      });
  }

        saveRedemptionHistory(): void {
    const totalINRAmount = this.originalINRAmount * this.days;
    const finalAmountINR = this.cfinalPrice / (this.selectedCurrency?.rate || 1);

    let redemptionData;

    if (this.paymentPayload.useLoyaltyPoints) {
      // When loyalty points are used - store the redemption record
      const pointsUsed = Math.min(this.loyaltyPoints, totalINRAmount);
      const discountAmount = pointsUsed; // Points are equivalent to INR discount

      redemptionData = {
        userID: this.paymentPayload.userId,
        bookingID: this.paymentPayload.bookingId,
        pointsUsed: pointsUsed,
        discountAmount: discountAmount
      };

      console.log('=== REDEMPTION HISTORY (POINTS USED) ===');
      console.log('Saving redemption for loyalty points used:', redemptionData);
    } else {
      // When NO loyalty points are used - store the points earned as "points used" in redemption
      const pointsEarned = Math.floor(finalAmountINR / 5); // Points earned = final price in INR / 5

      redemptionData = {
        userID: this.paymentPayload.userId,
        bookingID: this.paymentPayload.bookingId,
        pointsUsed: pointsEarned, // Store earned points as "pointsUsed" for redemption API
        discountAmount: 0 // No discount since no loyalty points were used
      };

      console.log('=== REDEMPTION HISTORY (POINTS EARNED) ===');
      console.log('Saving redemption for points earned (stored as pointsUsed):', redemptionData);
      console.log('Points calculation:', {
        finalAmountINR: finalAmountINR,
        finalPriceInSelectedCurrency: this.cfinalPrice,
        currencyRate: this.selectedCurrency?.rate,
        pointsEarned: pointsEarned
      });
    }

    console.log('===============================');

    // Debug token for redemption service
    const token = localStorage.getItem('authToken');
    console.log('Redemption service call details:', {
      hasToken: !!token,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
      serviceUrl: 'http://localhost:8087/user/redemption/add',
      payload: redemptionData
    });

    this.axiosService
      .request('POST', `http://localhost:8087/user/redemption/add`, redemptionData)
      .then((res) => {
        console.log('Redemption history saved successfully:', res);
        if (this.paymentPayload.useLoyaltyPoints) {
          console.log('✅ Successfully saved redemption record for loyalty points used');
        } else {
          console.log('✅ Successfully saved redemption record for points earned');
        }
      })
      .catch((err) => {
        console.error('❌ Failed to save redemption history:', {
          message: err.message,
          status: err.response?.status,
          statusText: err.response?.statusText,
          url: 'http://localhost:8087/user/redemption/add',
          payload: redemptionData
        });

        if (err.response?.status === 403) {
          console.warn('🔒 Authentication/Authorization issue with redemption service');
          console.warn('This is likely a backend permission issue for the redemption API');
          this.toastMessage = 'Payment successful! Redemption history service temporarily unavailable.';
          this.toastType = 'warning';
        } else if (err.response?.status === 401) {
          console.warn('🔑 Authentication token issue with redemption service');
          this.toastMessage = 'Payment successful! Authentication issue with redemption service.';
          this.toastType = 'warning';
        } else {
          console.warn('⚠️ Redemption service temporarily unavailable');
          this.toastMessage = 'Payment successful! Redemption tracking temporarily unavailable.';
          this.toastType = 'info';
        }

        console.warn('✅ PAYMENT COMPLETED SUCCESSFULLY - Only redemption tracking failed');
        console.error('Failed redemption payload:', JSON.stringify(redemptionData, null, 2));
      });
  }
}
