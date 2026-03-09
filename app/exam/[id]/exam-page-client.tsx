// app/exam/[id]/exam-page-client.tsx
'use client';

import { useEffect, useState } from 'react';
import ExamPortal from '@/components/exam/exam-portal';
import { FullscreenEnforcer } from '@/components/exam/fullscreen-enforcer';
import { ContentProtection } from '@/components/proctoring/content-protection';
import { TabSwitchDetector } from '@/components/proctoring/tab-detector';
import { Maximize2 } from 'lucide-react';

interface ExamPageClientProps {
  examId: number;
}

export default function ExamPageClient({ examId }: ExamPageClientProps) {
  const [showFullscreenPrompt, setShowFullscreenPrompt] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Enable content protection
    ContentProtection.disableCopyPaste();
    ContentProtection.disableRightClick();
    ContentProtection.disableInspect();

    // Setup tab switch detection
    const tabDetector = new TabSwitchDetector((count) => {
      console.log('[Proctoring] Tab switches:', count);
    });

    // Monitor fullscreen changes
    const handleFullscreenChange = () => {
      const isNowFullscreen = FullscreenEnforcer.isFullscreen();
      setIsFullscreen(isNowFullscreen);
      if (isNowFullscreen) {
        setShowFullscreenPrompt(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
      FullscreenEnforcer.exitFullscreen();
    };
  }, []);

  const handleEnterFullscreen = async () => {
    try {
      const element = document.documentElement;
      await FullscreenEnforcer.enforceFullscreen(element);
      setShowFullscreenPrompt(false);
      setIsFullscreen(true);
    } catch (err) {
      console.error('Fullscreen request failed:', err);
      alert('Please allow fullscreen mode to continue with the exam.');
    }
  };

  // Show fullscreen prompt before starting exam
  if (showFullscreenPrompt) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mb-4">
              <Maximize2 className="w-8 h-8 text-blue-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Fullscreen Required</h2>
            <p className="text-slate-400">
              This exam requires fullscreen mode for proctoring purposes. 
              Please click the button below to enter fullscreen and begin your exam.
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleEnterFullscreen}
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-5 h-5" />
              Enter Fullscreen & Start Exam
            </button>
            
            <p className="text-xs text-slate-500">
              Note: Exiting fullscreen during the exam may be flagged as suspicious activity.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ExamPortal examId={examId} />
      
      {/* Fullscreen exit warning */}
      {!isFullscreen && (
        <div className="fixed top-0 left-0 right-0 bg-red-600 text-white px-4 py-2 text-center text-sm font-medium z-50">
          ⚠️ Fullscreen mode exited - This has been recorded. Please re-enter fullscreen immediately.
          <button
            onClick={handleEnterFullscreen}
            className="ml-4 underline hover:no-underline"
          >
            Re-enter Fullscreen
          </button>
        </div>
      )}
    </>
  );
}