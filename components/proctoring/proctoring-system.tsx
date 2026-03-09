'use client';

import { useState, useEffect, useRef } from 'react';
import { WebcamMonitor } from './webcam-monitor';
import { AudioMonitor } from './audio-monitor';

interface ProctoringViolation {
  id: string;
  type: string;
  severity: 'warning' | 'critical';
  timestamp: number;
  message: string;
}

interface ProctoringSystemProps {
  onViolation?: (violation: ProctoringViolation) => void;
  enabled: boolean;
}

export default function ProctoringSystem({ onViolation, enabled }: ProctoringSystemProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [webcamActive, setWebcamActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [criticalViolations, setCriticalViolations] = useState(0);
  const webcamMonitorRef = useRef<WebcamMonitor | null>(null);
  const audioMonitorRef = useRef<AudioMonitor | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const initializeProctoring = async () => {
      const webcamMonitor = new WebcamMonitor();
      if (videoRef.current) {
        const webcamSuccess = await webcamMonitor.initialize(videoRef.current);
        if (webcamSuccess) {
          setWebcamActive(true);
          webcamMonitorRef.current = webcamMonitor;
          webcamMonitor.startMonitoring((violation, severity) => {
            handleViolation(violation, severity);
          });
        }
      }

      const audioMonitor = new AudioMonitor();
      const audioSuccess = await audioMonitor.initialize();
      if (audioSuccess) {
        setMicActive(true);
        audioMonitorRef.current = audioMonitor;
        audioMonitor.startMonitoring((violation, severity) => {
          handleViolation(violation, severity);
        });
      }
    };

    initializeProctoring();

    return () => {
      webcamMonitorRef.current?.stopMonitoring();
      audioMonitorRef.current?.stopMonitoring();
    };
  }, [enabled]);

  const handleViolation = (message: string, severity: 'warning' | 'critical') => {
    const violation: ProctoringViolation = {
      id: Date.now().toString(),
      type: message,
      severity,
      timestamp: Date.now(),
      message,
    };

    setViolations((prev) => [...prev, violation].slice(-10)); // Keep last 10 violations
    if (severity === 'critical') {
      setCriticalViolations((prev) => prev + 1);
    }
    onViolation?.(violation);

    if (severity === 'warning') {
      setTimeout(() => {
        setViolations((prev) => prev.filter((v) => v.id !== violation.id));
      }, 5000);
    }
  };

  if (!enabled) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-4">
      {/* Webcam Feed */}
      <div
        className={`w-48 h-36 rounded-lg border-2 overflow-hidden ${
          webcamActive ? 'border-green-500 bg-slate-900' : 'border-red-500 bg-slate-900'
        }`}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          playsInline
        />
        <div className="absolute bottom-2 left-2 text-xs font-medium text-white bg-black/50 px-2 py-1 rounded">
          {webcamActive ? 'Recording' : 'Inactive'}
        </div>
      </div>

      {/* Violation Alerts */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {violations.map((violation) => (
          <div
            key={violation.id}
            className={`px-3 py-2 rounded-lg text-sm text-white ${
              violation.severity === 'critical'
                ? 'bg-red-600/80'
                : 'bg-yellow-600/80'
            }`}
          >
            <p className="font-medium">{violation.message}</p>
            {violation.severity === 'critical' && (
              <p className="text-xs opacity-90">Critical violation recorded</p>
            )}
          </div>
        ))}
      </div>

      {/* Status Summary */}
      {criticalViolations > 0 && (
        <div className="px-3 py-2 bg-red-600/20 border border-red-600/50 rounded-lg text-sm text-red-400">
          <p className="font-semibold">Critical Violations: {criticalViolations}</p>
        </div>
      )}
    </div>
  );
}
