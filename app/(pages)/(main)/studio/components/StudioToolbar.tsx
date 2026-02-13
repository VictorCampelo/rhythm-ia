'use client';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Minus,
  MousePointer2,
  Play,
  Plus,
} from 'lucide-react';

interface StudioToolbarProps {
  t: (key: string, namespace?: string) => string;
  editMode: 'view' | 'add' | 'remove';
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
  viewMode: 'all' | 'group';
  showAllGroups: () => void;
  navigateGroup: (direction: 'prev' | 'next') => void;
  playGroup: () => void;
  selectedGroupIndex: number | null;
  totalGroups: number;
}

export function StudioToolbar({
  t,
  editMode,
  setEditMode,
  viewMode,
  showAllGroups,
  navigateGroup,
  playGroup,
  selectedGroupIndex,
  totalGroups,
}: StudioToolbarProps) {
  return (
    <TooltipProvider>
      <div className='flex items-center gap-2 p-1.5 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-full shadow-2xl z-50 pointer-events-auto'>
        {/* Edit Modes */}
        <div className='flex items-center gap-1 px-1 border-r border-slate-700/50 mr-1'>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={editMode === 'view' ? 'default' : 'ghost'}
                size='icon'
                className='h-8 w-8 rounded-full'
                onClick={() => setEditMode('view')}
              >
                <MousePointer2 className='h-4 w-4' />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('view', 'studio')}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={editMode === 'add' ? 'default' : 'ghost'}
                size='icon'
                className='h-8 w-8 rounded-full'
                onClick={() => setEditMode('add')}
              >
                <Plus className='h-4 w-4' />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('add', 'studio')}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={editMode === 'remove' ? 'default' : 'ghost'}
                size='icon'
                className='h-8 w-8 rounded-full'
                onClick={() => setEditMode('remove')}
              >
                <Minus className='h-4 w-4' />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('remove', 'studio')}</TooltipContent>
          </Tooltip>
        </div>

        {/* View Modes */}
        <div className='flex items-center gap-1 px-1 border-r border-slate-700/50 mr-1'>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === 'all' ? 'default' : 'ghost'}
                size='icon'
                className='h-8 w-8 rounded-full'
                onClick={showAllGroups}
              >
                <Eye className='h-4 w-4' />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('allGroups', 'studio')}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === 'group' ? 'default' : 'ghost'}
                size='icon'
                className='h-8 w-8 rounded-full'
                onClick={() => navigateGroup('next')}
              >
                <EyeOff className='h-4 w-4' />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('singleGroup', 'studio')}</TooltipContent>
          </Tooltip>
        </div>

        {/* Group Navigation (Contextual) */}
        {viewMode === 'group' && totalGroups > 0 && (
          <div className='flex items-center gap-2 px-1 border-r border-slate-700/50 mr-1'>
            <Button
              variant='ghost'
              size='icon'
              className='h-7 w-7 rounded-full'
              onClick={() => navigateGroup('prev')}
            >
              <ChevronLeft className='h-4 w-4' />
            </Button>

            <span className='text-[10px] font-bold text-slate-300 min-w-[60px] text-center uppercase tracking-wider'>
              {t('group', 'studio')} {(selectedGroupIndex ?? 0) + 1} /{' '}
              {totalGroups}
            </span>

            <Button
              variant='ghost'
              size='icon'
              className='h-7 w-7 rounded-full'
              onClick={() => navigateGroup('next')}
            >
              <ChevronRight className='h-4 w-4' />
            </Button>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='secondary'
                  size='icon'
                  className='h-7 w-7 rounded-full ml-1'
                  onClick={playGroup}
                >
                  <Play className='h-3 w-3 fill-current' />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('playGroup', 'studio')}</TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Mode Description */}
        <div className='px-4 py-1'>
          <span className='text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] whitespace-nowrap'>
            {editMode === 'view' && 'View Mode - Drag to move points'}
            {editMode === 'add' && 'Add Mode - Click to add points'}
            {editMode === 'remove' && 'Remove Mode - Click to delete points'}
          </span>
        </div>
      </div>
    </TooltipProvider>
  );
}
