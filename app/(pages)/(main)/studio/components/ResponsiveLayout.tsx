'use client';

import { useEffect, useRef, useState } from 'react';

interface ResponsiveLayoutProps {
  controlPanel: React.ReactNode;
  canvas: React.ReactNode;
  bottomPanel?: React.ReactNode;
}

export function ResponsiveLayout({
  controlPanel,
  canvas,
  bottomPanel,
}: ResponsiveLayoutProps) {
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;

    const checkViewport = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        setIsMobile(width < 768);
      }
    };

    checkViewport();

    const debouncedCheck = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(checkViewport, 150);
    };

    const resizeObserver = new ResizeObserver(debouncedCheck);

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    const handleWindowResize = () => {
      debouncedCheck();
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      clearTimeout(resizeTimeout);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  if (isMobile) {
    return (
      <div
        ref={containerRef}
        className='h-[calc(100vh-80px)] flex flex-col overflow-hidden'
      >
        {/* Mobile Canvas Area (Fixed Height) */}
        <div className='h-[40vh] relative bg-slate-900/50 border-b border-slate-800 overflow-hidden shadow-inner flex-shrink-0'>
          {canvas}
        </div>

        {/* Mobile Control Area (Scrollable) */}
        <div className='flex-1 overflow-y-auto overscroll-contain bg-slate-950 px-3 py-4 space-y-4'>
          {controlPanel}
          {bottomPanel && (
            <div className='mt-4 pt-4 border-t border-slate-800'>
              {bottomPanel}
            </div>
          )}
          <div className='h-20' /> {/* Spacer for safe area */}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className='h-[calc(100vh-80px)] flex gap-4 p-4 overflow-hidden'
    >
      {/* Sidebar */}
      <div className='w-85 flex-shrink-0 space-y-4 flex flex-col overflow-y-auto pr-2 custom-scrollbar'>
        {controlPanel}
      </div>

      {/* Main Workspace */}
      <div className='flex-1 flex flex-col min-w-0 gap-4'>
        {/* Canvas Area */}
        <div className='flex-1 relative bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden shadow-inner'>
          {canvas}
        </div>

        {/* Bottom Panel */}
        {bottomPanel && (
          <div className='h-64 flex-shrink-0 bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden shadow-sm'>
            {bottomPanel}
          </div>
        )}
      </div>
    </div>
  );
}
