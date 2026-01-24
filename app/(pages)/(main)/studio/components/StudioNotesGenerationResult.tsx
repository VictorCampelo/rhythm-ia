import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Minus,
  Play,
  Plus,
} from 'lucide-react';
import { Label } from 'recharts';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent } from '../../../../components/ui/card';

export default function StudioNotesGenerationResult(props: {
  t: (key: string, defaultValue?: string) => string;
  length: number;
  editMode: 'view' | 'add' | 'remove';
  selectedGroupIndex: number | null;
  viewMode: 'all' | 'group';
  showAllGroups: () => void;
  navigateGroup: (direction: 'prev' | 'next') => void;
  playGroup: () => void;
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
}) {
  return (
    <Card>
      <CardContent className='p-2 md:p-3 space-y-2'>
        <div>
          <Label className='text-xs md:text-sm'>
            {props.t('studio.editTools', 'studio')}
          </Label>
          <div className='flex gap-1 w-full'>
            <Button
              variant={props.editMode === 'view' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('view')}
              className='flex-1 h-8 text-xs md:text-sm'
            >
              {props.t('studio.view', 'studio')}
            </Button>
            <Button
              variant={props.editMode === 'add' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('add')}
              className='flex-1 h-8 text-xs md:text-sm'
            >
              <Plus className='h-3 w-3 md:h-4 md:w-4' />
              <span className='hidden md:inline ml-1'>
                {props.t('studio.add', 'studio')}
              </span>
            </Button>
            <Button
              variant={props.editMode === 'remove' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('remove')}
              className='flex-1 h-8 text-xs md:text-sm'
            >
              <Minus className='h-3 w-3 md:h-4 md:w-4' />
              <span className='hidden md:inline ml-1'>
                {props.t('studio.remove', 'studio')}
              </span>
            </Button>
          </div>
        </div>
        <div>
          <Label className='text-xs md:text-sm'>
            {props.t('studio.viewOptions', 'studio')}
          </Label>
          <div className='flex gap-1 w-full'>
            <Button
              variant={props.viewMode === 'all' ? 'default' : 'outline'}
              size='sm'
              onClick={props.showAllGroups}
              className='flex-1 h-8 text-xs md:text-sm'
            >
              <Eye className='h-3 w-3 md:h-4 md:w-4 md:mr-1' />
              <span className='hidden md:inline'>
                {props.t('studio.allGroups', 'studio')}
              </span>
            </Button>
            <Button
              variant={props.viewMode === 'group' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.navigateGroup('next')}
              className='flex-1 h-8 text-xs md:text-sm'
            >
              <EyeOff className='h-3 w-3 md:h-4 md:w-4 md:mr-1' />
              <span className='hidden md:inline'>
                {props.t('studio.singleGroup', 'studio')}
              </span>
            </Button>
          </div>
        </div>
        {props.viewMode === 'group' && (
          <div>
            <Label className='text-xs md:text-sm'>
              {props.t('studio.groupNavigation', 'studio')}
            </Label>
            <div className='flex gap-1 w-full items-center'>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('prev')}
                className='h-8 w-8'
              >
                <ChevronLeft className='h-3 w-3 md:h-4 md:w-4' />
              </Button>
              <div className='flex-1 text-center text-xs md:text-sm font-medium p-1.5 md:p-2 bg-muted rounded-md'>
                {props.t('studio.group', 'studio')}{' '}
                {(props.selectedGroupIndex ?? 0) + 1} / {props.length}
              </div>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('next')}
                className='h-8 w-8'
              >
                <ChevronRight className='h-3 w-3 md:h-4 md:w-4' />
              </Button>
              <Button
                size='icon'
                variant='secondary'
                onClick={props.playGroup}
                className='h-8 w-8'
              >
                <Play className='h-3 w-3 md:h-4 md:w-4' />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
