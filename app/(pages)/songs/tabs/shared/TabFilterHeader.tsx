'use client';

interface TabFilterHeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
}

export function TabFilterHeader({
  title,
  subtitle,
  children,
  className = '',
}: TabFilterHeaderProps) {
  return (
    <div
      className={`px-4 py-6 sm:px-6 sm:py-8 border-b border-white/[0.03] bg-white/[0.01] ${className}`.trim()}
    >
      <div className='flex flex-col space-y-1.5 max-w-2xl'>
        <h2 className='text-2xl sm:text-3xl md:text-4xl font-black tracking-tighter leading-none uppercase'>
          <span className='bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-xl drop-shadow-[0_0_15px_rgba(168,85,247,0.25)]'>
            {title}
          </span>
        </h2>
        {subtitle && (
          <p className='text-white/30 text-xs sm:text-sm font-medium tracking-tight'>
            {subtitle}
          </p>
        )}
      </div>
      {children && <div className='mt-4 sm:mt-6'>{children}</div>}
    </div>
  );
}
