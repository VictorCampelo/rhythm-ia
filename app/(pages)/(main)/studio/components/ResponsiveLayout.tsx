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
    // Initial check
    const checkViewport = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        setIsMobile(width < 768);
      }
    };

    checkViewport();

    // ResizeObserver for dynamic layout recalculation
    const resizeObserver = new ResizeObserver(() => {
      checkViewport();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Fallback: window resize listener
    const handleWindowResize = () => {
      checkViewport();
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`h-[calc(100vh-80px)] ${isMobile
          ? 'flex flex-col gap-4 p-4 overflow-y-auto'
          : 'grid grid-cols-1 lg:grid-cols-3 gap-4 p-4'
        }`}
    >
      {/* Control Panel */}
      <div
        className={`${isMobile
            ? 'w-full order-1'
            : 'lg:col-span-1 space-y-4 flex flex-col'
          }`}
      >
        {controlPanel}
      </div>

      {/* Canvas Section */}
      <div
        className={`${isMobile
            ? 'w-full order-2'
            : 'lg:col-span-2 flex flex-col'
          }`}
      >
        {canvas}
      </div>
    </div>
  );
}
