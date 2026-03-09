'use client';

interface AudioAnalysis {
  isSpeech: boolean;
  volume: number;
  frequencyData: number[];
}

export class AudioMonitor {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private onViolationCallback?: (violation: string, severity: 'warning' | 'critical') => void;
  private consecutiveSpeechDetections = 0;
  private noiseThreshold = 0.1;

  async initialize(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });

      this.stream = stream;
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;

      source.connect(this.analyser);

      return true;
    } catch (error) {
      console.error('[Proctoring] Failed to access microphone:', error);
      return false;
    }
  }

  startMonitoring(onViolation?: (violation: string, severity: 'warning' | 'critical') => void) {
    this.onViolationCallback = onViolation;

    setInterval(() => this.analyzeAudio(), 500);
  }

  private analyzeAudio() {
    if (!this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    const normalizedVolume = average / 255;

    const analysis = this.detectSpeech(dataArray, normalizedVolume);

    if (analysis.isSpeech && normalizedVolume > this.noiseThreshold) {
      this.consecutiveSpeechDetections++;
      if (this.consecutiveSpeechDetections >= 3) {
        this.onViolationCallback?.('Human speech detected', 'critical');
        this.consecutiveSpeechDetections = 0;
      } else if (this.consecutiveSpeechDetections === 1) {
        this.onViolationCallback?.('Background noise detected', 'warning');
      }
    } else {
      this.consecutiveSpeechDetections = 0;
    }
  }

  private detectSpeech(frequencyData: Uint8Array, volume: number): AudioAnalysis {
    // Simple speech detection based on frequency analysis
    // In production, use ML model for accurate speech detection
    const midFrequencyBins = frequencyData.slice(frequencyData.length / 3, (frequencyData.length * 2) / 3);
    const averageMidFrequency = midFrequencyBins.reduce((a, b) => a + b) / midFrequencyBins.length;

    return {
      isSpeech: volume > 0.15 && averageMidFrequency > 50,
      volume,
      frequencyData: Array.from(frequencyData),
    };
  }

  stopMonitoring() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}
