'use client';

interface FaceDetectionResult {
  faceDetected: boolean;
  faceCount: number;
  confidence: number;
  lookingAway: boolean;
  faceCovered: boolean;
}

export class WebcamMonitor {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private stream: MediaStream | null = null;
  private onViolationCallback?: (violation: string, severity: 'warning' | 'critical') => void;
  private faceNotDetectedDuration = 0;
  private consecutiveMultipleFaces = 0;
  private lookingAwayCount = 0;

  async initialize(videoElement: HTMLVideoElement): Promise<boolean> {
    try {
      this.video = videoElement;
      this.canvas = document.createElement('canvas');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      this.stream = stream;
      this.video.srcObject = stream;

      return new Promise((resolve) => {
        if (this.video) {
          this.video.onloadedmetadata = () => {
            this.video?.play();
            resolve(true);
          };
        }
      });
    } catch (error) {
      console.error('[Proctoring] Failed to access webcam:', error);
      return false;
    }
  }

  startMonitoring(onViolation?: (violation: string, severity: 'warning' | 'critical') => void) {
    this.onViolationCallback = onViolation;
    setInterval(() => this.performFaceDetection(), 1000);
  }

  private performFaceDetection() {
    if (!this.video || !this.canvas) return;
    const detection = this.simulateFaceDetection();

    if (!detection.faceDetected) {
      this.faceNotDetectedDuration++;
      if (this.faceNotDetectedDuration >= 5) {
        this.onViolationCallback?.('Face not detected for extended period', 'critical');
        this.faceNotDetectedDuration = 0;
      } else if (this.faceNotDetectedDuration === 2) {
        this.onViolationCallback?.('Face not visible', 'warning');
      }
    } else {
      this.faceNotDetectedDuration = 0;
    }

    if (detection.faceCount > 1) {
      this.consecutiveMultipleFaces++;
      if (this.consecutiveMultipleFaces >= 2) {
        this.onViolationCallback?.('Multiple faces detected', 'critical');
        this.consecutiveMultipleFaces = 0;
      } else {
        this.onViolationCallback?.('Multiple faces detected', 'warning');
      }
    } else {
      this.consecutiveMultipleFaces = 0;
    }

    if (detection.lookingAway) {
      this.lookingAwayCount++;
      if (this.lookingAwayCount >= 3) {
        this.onViolationCallback?.('Student looking away repeatedly', 'warning');
        this.lookingAwayCount = 0;
      }
    } else {
      this.lookingAwayCount = 0;
    }

    if (detection.faceCovered) {
      this.onViolationCallback?.('Face covered or obscured', 'critical');
    }
  }

  private simulateFaceDetection(): FaceDetectionResult {
    return {
      faceDetected: Math.random() > 0.1,
      faceCount: Math.random() > 0.95 ? 2 : 1,
      confidence: Math.random() * 100,
      lookingAway: Math.random() > 0.85,
      faceCovered: false,
    };
  }

  stopMonitoring() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
    }
  }

  captureScreenshot(): string | null {
    if (!this.video || !this.canvas) return null;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return null;

    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;
    ctx.drawImage(this.video, 0, 0);

    return this.canvas.toDataURL('image/jpeg');
  }
}
