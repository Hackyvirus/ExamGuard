// components/exam/exam-timer.tsx
'use client';

import { Clock, AlertCircle } from 'lucide-react';

interface ExamTimerProps {
  timeRemaining: number; // in seconds
}

export default function ExamTimer({ timeRemaining }: ExamTimerProps) {
  const hours = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  // Determine color based on time remaining
  const isLowTime = timeRemaining < 300; // Less than 5 minutes
  const isCriticalTime = timeRemaining < 60; // Less than 1 minute

  const colorClass = isCriticalTime
    ? 'text-red-400 bg-red-600/20 border-red-500'
    : isLowTime
    ? 'text-yellow-400 bg-yellow-600/20 border-yellow-500'
    : 'text-blue-400 bg-blue-600/20 border-blue-500';

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-lg border ${colorClass}`}>
      {isCriticalTime ? (
        <AlertCircle className="w-5 h-5 animate-pulse" />
      ) : (
        <Clock className="w-5 h-5" />
      )}
      <div>
        <div className="text-xs opacity-80">Time Remaining</div>
        <div className="text-lg font-bold font-mono">
          {hours > 0 && `${formatTime(hours)}:`}
          {formatTime(minutes)}:{formatTime(seconds)}
        </div>
      </div>
    </div>
  );
}