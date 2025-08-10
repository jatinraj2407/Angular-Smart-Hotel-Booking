import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AxiosService } from '../../../core/axios/axios.service';
import { RedemptionComponent } from '../redemption/redemption.component';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-loyality',
  standalone: true,
  imports: [CommonModule,RedemptionComponent],
  templateUrl: './loyality.component.html',
  styleUrls: ['./loyality.component.scss']
})
export class LoyalityComponent {
  loyaltyPoints: number = 0;
  userId!: number;
  userName: string = '';
  loading: boolean = false;

  toastMessage = '';
  toastType: 'success' | 'danger' = 'success';

  constructor(private axiosService: AxiosService) {}

  ngOnInit(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.userName = payload.name || 'Guest User';
      this.userId = payload.userId;

      // Show welcome toast
      this.showToast(`Welcome to your loyalty dashboard, ${this.userName}!`, 'success');

      this.fetchLoyaltyPoints(payload.userId);
    } else {
      this.showToast('Please log in to view your loyalty points.', 'danger');
    }
  }

  fetchLoyaltyPoints(id: number): void {
    this.loading = true;
    const url = `http://localhost:8086/user/loyality/user/${id}`;
    this.axiosService
      .request('GET', url, {})
      .then(res => {
        // If pointsBalance is null/undefined, treat as 0
        this.loyaltyPoints = res.data.pointsBalance != null ? res.data.pointsBalance : 0;
        this.loading = false;
        console.log(res.data);

        // Show success toast when points are loaded
        if (this.loyaltyPoints > 0) {
          this.showToast(`Great! You have ${this.loyaltyPoints} loyalty points!`, 'success');
          this.celebrateWithConfetti();
        } else {
          this.showToast('Loyalty points loaded. Start booking to earn points!', 'success');
          this.showBasicConfetti();
        }
      })
      .catch(() => {
        // On error, just set points to 0 and show error toast
        this.loyaltyPoints = 0;
        this.loading = false;
        this.showToast('Unable to load loyalty points. Please try again later.', 'danger');
      });
  }

  celebrateWithConfetti(): void {
    // Check if user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return; // Skip confetti for users who prefer reduced motion
    }

    // Different confetti effects based on points amount (optimized)
    if (this.loyaltyPoints >= 1000) {
      // Epic celebration for high points (reduced intensity)
      this.fireConfettiCannon();
    } else if (this.loyaltyPoints >= 500) {
      // Medium celebration
      this.fireMediumConfetti();
    } else {
      // Basic celebration
      this.fireBasicConfetti();
    }
  }

  fireConfettiCannon(): void {
    // Reduced duration and particle count for better performance
    const duration = 2000; // Reduced from 3000ms
    const end = Date.now() + duration;
    let frameCount = 0;

    (function frame() {
      frameCount++;

      // Reduce frequency - only fire every 3rd frame for performance
      if (frameCount % 3 === 0) {
        // Reduced particle count from 7 to 3
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ff0a54', '#ff477e', '#ff7096'],
          disableForReducedMotion: true
        });

        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#0099ff', '#00ccff', '#66ddff'],
          disableForReducedMotion: true
        });
      }

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }

  fireMediumConfetti(): void {
    confetti({
      particleCount: 50, // Reduced from 100
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1'],
      disableForReducedMotion: true,
      scalar: 0.8 // Smaller particles for better performance
    });
  }

  fireBasicConfetti(): void {
    confetti({
      particleCount: 25, // Reduced from 50
      spread: 45,
      origin: { y: 0.7 },
      colors: ['#667eea', '#764ba2'],
      disableForReducedMotion: true,
      scalar: 0.7 // Smaller particles
    });
  }

  showBasicConfetti(): void {
    // Small celebration for new users (optimized)
    confetti({
      particleCount: 15, // Reduced from 30
      spread: 30,
      origin: { y: 0.8 },
      colors: ['#a8edea', '#fed6e3'],
      disableForReducedMotion: true,
      scalar: 0.6 // Smaller particles
    });
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;

    // Auto-dismiss after different durations based on type
    const duration = type === 'success' ? 4000 : 6000;
    setTimeout(() => this.toastMessage = '', duration);
  }

  dismissToast(): void {
    this.toastMessage = '';
  }
}
