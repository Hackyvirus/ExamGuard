'use client';

export class TabSwitchDetector {
  private violationCount = 0;
  private onViolationCallback?: (count: number) => void;

  constructor(onViolation?: (count: number) => void) {
    this.onViolationCallback = onViolation;
    this.setupListeners();
  }

  private setupListeners() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.violationCount++;
        console.log('[Proctoring] Tab switch detected. Violation count:', this.violationCount);
        this.onViolationCallback?.(this.violationCount);

        if (this.violationCount >= 3) {
          console.log('[Proctoring] Auto-submitting exam due to repeated tab switches');
        }
      }
    });

    window.addEventListener('blur', () => {
      this.violationCount++;
      console.log('[Proctoring] Window blur detected. Violation count:', this.violationCount);
      this.onViolationCallback?.(this.violationCount);
    });
  }

  getViolationCount() {
    return this.violationCount;
  }

  reset() {
    this.violationCount = 0;
  }
}
