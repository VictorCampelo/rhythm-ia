'use client';

import { Button } from '@/components/ui/button';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface TabEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Optional action: { label, onClick } or { label, href } */
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
}

export function TabEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}: TabEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center flex-1 py-12 px-4 ${className}`.trim()}
    >
      <Icon className='w-16 h-16 text-slate-400 mb-4' />
      <h3 className='text-lg font-semibold text-white mb-2'>{title}</h3>
      <p className='text-slate-400 text-center mb-4 max-w-sm'>{description}</p>
      {action && (
        <>
          {action.href ? (
            <Button asChild>
              <Link href={action.href}>{action.label}</Link>
            </Button>
          ) : (
            <Button onClick={action.onClick}>{action.label}</Button>
          )}
        </>
      )}
    </div>
  );
}
