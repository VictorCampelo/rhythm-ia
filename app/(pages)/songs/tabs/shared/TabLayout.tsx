'use client';

interface TabLayoutProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  showBackground?: boolean;
  scrollClassName?: string;
  /** Optional content after the scroll area (e.g. PremiumNotice) */
  footer?: React.ReactNode;
}

export function TabLayout({
  children,
  header,
  showBackground = true,
  scrollClassName,
  footer,
}: TabLayoutProps) {
  return (
    <div className='relative h-full flex flex-col'>
      {showBackground && (
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
      )}
      <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6 mb-4 sm:mb-6'>
        {header && (
          <div className='flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4 px-3 sm:px-6'>
            {header}
          </div>
        )}
        <div
          className={`flex-1 overflow-y-auto overflow-x-hidden min-h-0 px-3 sm:px-6 pb-4 sm:pb-6 ${scrollClassName ?? ''}`.trim()}
          style={{ scrollbarGutter: 'stable' }}
        >
          {children}
        </div>
        {footer}
      </div>
    </div>
  );
}
