'use client';

interface TabFilterHeaderProps {
  title: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function TabFilterHeader({
  title,
  children,
  className = '',
}: TabFilterHeaderProps) {
  return (
    <div className={`space-y-3 sm:space-y-4 ${className}`.trim()}>
      <h2 className='text-2xl sm:text-3xl font-bold text-white'>{title}</h2>
      {children}
    </div>
  );
}
