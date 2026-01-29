'use client';

import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface SongDetailModalShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Content for the cover image area (aspect 4/3); overlay gradient is applied by the shell */
  imageSlot: React.ReactNode;
  /** Optional badge/content at top-left of the image */
  topLeftSlot?: React.ReactNode;
  /** Optional badge/content at top-right of the image */
  topRightSlot?: React.ReactNode;
  children: React.ReactNode;
  /** Optional wrapper class for the inner card (e.g. motion variants) */
  innerClassName?: string;
}

export function SongDetailModalShell({
  open,
  onOpenChange,
  imageSlot,
  topLeftSlot,
  topRightSlot,
  children,
  innerClassName = '',
}: SongDetailModalShellProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-transparent border-0 p-0 text-white max-w-[95vw] sm:max-w-sm md:max-w-md max-h-[85vh] mx-auto'>
        <div
          className={`bg-slate-900/90 backdrop-blur-md border border-indigo-400/30 rounded-xl shadow-2xl max-h-full flex flex-col ${innerClassName}`.trim()}
        >
          <div className='relative flex-shrink-0'>
            <div className='relative w-full aspect-[4/3]'>
              {imageSlot}
              <div className='absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent rounded-t-xl' />
            </div>
            {topLeftSlot && (
              <div className='absolute top-2 left-2'>{topLeftSlot}</div>
            )}
            {topRightSlot && (
              <div className='absolute top-2 right-2'>{topRightSlot}</div>
            )}
          </div>
          <div className='flex-1 min-h-0 overflow-y-auto'>{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
