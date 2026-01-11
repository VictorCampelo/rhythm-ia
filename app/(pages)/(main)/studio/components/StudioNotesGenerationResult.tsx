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
      <CardContent className='p-3 space-y-2'>
        <div>
          <Label>{props.t('studio.editTools', 'studio')}</Label>
          <div className='flex gap-1 w-full'>
            <Button
              variant={props.editMode === 'view' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('view')}
              className='flex-1'
            >
              {' '}
              {props.t('studio.view', 'studio')}{' '}
            </Button>
            <Button
              variant={props.editMode === 'add' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('add')}
              className='flex-1'
            >
              {' '}
              <Plus className='h-4 w-4' />{' '}
              {props.t('studio.add', 'studio')}{' '}
            </Button>
            <Button
              variant={props.editMode === 'remove' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('remove')}
              className='flex-1'
            >
              {' '}
              <Minus className='h-4 w-4' />{' '}
              {props.t('studio.remove', 'studio')}{' '}
            </Button>
          </div>
        </div>
        <div>
          <Label>{props.t('studio.viewOptions', 'studio')}</Label>
          <div className='flex gap-1 w-full'>
            <Button
              variant={props.viewMode === 'all' ? 'default' : 'outline'}
              size='sm'
              onClick={props.showAllGroups}
              className='flex-1'
            >
              {' '}
              <Eye className='h-4 w-4 mr-1' />{' '}
              {props.t('studio.allGroups', 'studio')}{' '}
            </Button>
            <Button
              variant={props.viewMode === 'group' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.navigateGroup('next')}
              className='flex-1'
            >
              {' '}
              <EyeOff className='h-4 w-4 mr-1' />{' '}
              {props.t('studio.singleGroup', 'studio')}{' '}
            </Button>
          </div>
        </div>
        {props.viewMode === 'group' && (
          <div>
            <Label>{props.t('studio.groupNavigation', 'studio')}</Label>
            <div className='flex gap-1 w-full items-center'>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('prev')}
              >
                {' '}
                <ChevronLeft className='h-4 w-4' />{' '}
              </Button>
              <div className='flex-1 text-center text-sm font-medium p-2 bg-muted rounded-md'>
                {' '}
                {props.t('studio.group', 'studio')}{' '}
                {(props.selectedGroupIndex ?? 0) + 1} / {props.length}{' '}
              </div>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('next')}
              >
                {' '}
                <ChevronRight className='h-4 w-4' />{' '}
              </Button>
              <Button size='icon' variant='secondary' onClick={props.playGroup}>
                {' '}
                <Play className='h-4 w-4' />{' '}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
