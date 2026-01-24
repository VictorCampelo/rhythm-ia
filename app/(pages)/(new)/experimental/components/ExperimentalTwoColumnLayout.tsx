'use client';

import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';
import { FloatingElements } from './FloatingElements';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ReactNode, useEffect, useState } from 'react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  disabled?: boolean;
}

interface ExperimentalTwoColumnLayoutProps {
  // Left Panel Props
  leftPanelHeader?: ReactNode;
  leftPanelExtraHeader?: ReactNode; // Additional header content (e.g., search bar)
  leftPanelContent: ReactNode;
  leftPanelWidth?: string; // e.g., 'md:w-[38%] lg:w-[35%]'
  
  // Right Panel Props
  rightPanelContent?: ReactNode | null;
  rightPanelHeader?: ReactNode; // Optional header for right panel (e.g., header icons)
  
  // Header Props
  headerGradient?: string; // e.g., 'from-indigo-500/10 via-purple-500/5 to-indigo-500/10'
  showBackButton?: boolean;
  showHomeButton?: boolean;
  headerIcons?: ReactNode;
  
  // Background Props
  backgroundImageUrl?: string;
  showFloatingElements?: boolean;
  
  // Volume control
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  menuItems: MenuItem[];
  
  // Mobile handling
  isMobile?: boolean;
  mobileModalContent?: ReactNode;
  showMobileModal?: boolean;
  onCloseMobileModal?: () => void;
}

export function ExperimentalTwoColumnLayout({
  leftPanelHeader,
  leftPanelExtraHeader,
  leftPanelContent,
  leftPanelWidth = 'md:w-[40%] lg:w-[38%]',
  rightPanelContent,
  rightPanelHeader,
  headerGradient = 'from-indigo-500/10 via-purple-500/5 to-indigo-500/10',
  showBackButton = true,
  showHomeButton = true,
  headerIcons,
  backgroundImageUrl,
  showFloatingElements = true,
  volume = 1,
  onVolumeChange,
  menuItems,
  isMobile: externalIsMobile,
  mobileModalContent,
  showMobileModal,
  onCloseMobileModal,
}: ExperimentalTwoColumnLayoutProps) {
  const router = useRouter();
  const [internalIsMobile, setInternalIsMobile] = useState(false);
  const isMobile = externalIsMobile !== undefined ? externalIsMobile : internalIsMobile;

  useEffect(() => {
    if (externalIsMobile === undefined) {
      const checkIsMobile = () => {
        setInternalIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
      };
      checkIsMobile();
      window.addEventListener('resize', checkIsMobile);
      return () => window.removeEventListener('resize', checkIsMobile);
    }
  }, [externalIsMobile]);

  return (
    <div className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900'>
      {/* Floating Elements Background */}
      {showFloatingElements && <FloatingElements />}

      {/* Background Image */}
      {backgroundImageUrl && (
        <div className='absolute inset-0 -z-10'>
          <Image
            src={backgroundImageUrl}
            alt='Background'
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-slate-900/20' />
        </div>
      )}

      {/* Main Layout - Two Column Responsive */}
      <div className='flex flex-col md:flex-row w-full h-screen relative p-2 sm:p-3 md:p-4 gap-2 sm:gap-3 md:gap-4 overflow-hidden'>
        {/* Left Panel */}
        <div className={`w-full ${leftPanelWidth} flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm ${rightPanelContent ? 'md:border-r border-slate-700/30' : ''} rounded-xl shadow-xl overflow-hidden h-full`}>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 relative'>
            <div className={`absolute inset-0 bg-gradient-to-r ${headerGradient}`} />
            <div className='relative flex items-center justify-between gap-2 p-2 border-b border-slate-700/30 min-w-0'>
              <div className='flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0'>
                {showBackButton && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.back()}
                    className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-indigo-400/90 hover:bg-indigo-400 rounded-lg shadow-lg shadow-indigo-500/50 text-slate-900 transition-all flex-shrink-0'
                  >
                    <ChevronLeft className='w-4 h-4 sm:w-4 sm:h-4 font-bold' />
                  </motion.button>
                )}

                {showHomeButton && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.push('/new-home')}
                    className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-purple-500/30 hover:bg-purple-500/40 rounded-lg text-purple-300 transition-all border border-purple-400/30 flex-shrink-0'
                  >
                    <Home className='w-3.5 h-3.5 sm:w-3.5 sm:h-3.5' />
                  </motion.button>
                )}

                {/* Custom Header Content */}
                {leftPanelHeader && (
                  <div className='flex-1 min-w-0'>
                    {leftPanelHeader}
                  </div>
                )}
              </div>

              {/* Header Icons - Minimal mode: only points, login, and language */}
              <div className='flex-shrink-0'>
                {headerIcons || (
                  <ExperimentalHeaderIcons
                    menuItems={menuItems}
                    volume={volume}
                    onVolumeChange={onVolumeChange}
                    inline={true}
                    minimal={true}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Extra Header (e.g., Search Bar) */}
          {leftPanelExtraHeader && (
            <div className='flex-shrink-0'>
              {leftPanelExtraHeader}
            </div>
          )}

          {/* Scrollable Content */}
          <div className='flex-1 overflow-y-auto min-h-0 p-3 space-y-3'>
            {leftPanelContent}
          </div>
        </div>

        {/* Right Panel - Only render if content is provided */}
        {rightPanelContent && (
          isMobile && mobileModalContent && showMobileModal ? (
            // Mobile: Show as modal
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className='fixed top-0 left-0 right-0 bottom-0 z-[9999] flex items-center justify-center p-4'
                onClick={onCloseMobileModal}
              >
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className='absolute inset-0 bg-black/80 backdrop-blur-md'
                />
                
                {/* Modal Content */}
                <motion.div
                  initial={{ scale: 0.9, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.9, y: 20, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className='relative w-full h-full max-h-[90vh] bg-slate-900/95 backdrop-blur-2xl rounded-2xl overflow-hidden border-2 border-blue-500/40 shadow-2xl flex flex-col'
                >
                  {mobileModalContent}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          ) : (
            // Desktop: Show as side panel
            <div className='flex-1 w-full md:w-auto flex flex-col relative z-10 rounded-xl overflow-hidden h-full'>
              {/* Optional Right Panel Header */}
              {rightPanelHeader && (
                <div className='absolute top-2 right-2 z-20'>
                  {rightPanelHeader}
                </div>
              )}

              {/* Scrollable Content - Full Height */}
              <div className='flex-1 overflow-y-auto min-h-0 h-full'>
                {rightPanelContent}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
