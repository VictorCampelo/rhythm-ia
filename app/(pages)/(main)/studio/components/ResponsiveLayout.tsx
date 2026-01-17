'use client';

import { useEffect, useRef, useState } from 'react';

interface ResponsiveLayoutProps {
  controlPanel: React.ReactNode;
  canvas: React.ReactNode;
}

export function ResponsiveLayout({
  controlPanel,
  canvas,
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
        <div className='flex-1 overflow-y-auto overscroll-contain'>
          <div className='p-3 space-y-3'>
            <div className='sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 -mx-3 px-3 pb-3'>
              {canvas}
            </div>
            <div className='pb-safe'>{controlPanel}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className='h-[calc(100vh-80px)] grid grid-cols-1 lg:grid-cols-3 gap-4 p-4'
    >
      <div className='lg:col-span-1 space-y-4 flex flex-col overflow-y-auto'>
        {controlPanel}
      </div>
      <div className='lg:col-span-2 flex flex-col'>{canvas}</div>
    </div>
  );
}
