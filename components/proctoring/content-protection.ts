'use client';

export class ContentProtection {
  static disableCopyPaste() {
    document.addEventListener('copy', (e) => e.preventDefault());
    document.addEventListener('cut', (e) => e.preventDefault());
    document.addEventListener('paste', (e) => e.preventDefault());

    document.addEventListener('keydown', (e) => {
      const isMac = navigator.userAgent.includes('Mac');
      const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

      if (ctrlKey && ['c', 'x', 'v', 'a'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }

      if (ctrlKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
      }
    });
  }

  static disableRightClick() {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  static disableInspect() {
    document.addEventListener('keydown', (e) => {
      const isMac = navigator.userAgent.includes('Mac');
      const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

      if (e.key === 'F12' || (ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(e.key.toLowerCase()))) {
        e.preventDefault();
      }
    });

    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
