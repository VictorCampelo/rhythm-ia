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
import { Button } from '../../../../components/ui/button';
import { Card, CardContent } from '../../../../components/ui/card';
import { Label } from '../../../../components/ui/label';

export default function StudioNotesGenerationResult(props: {
  t: (key: string, namespace?: string) => string;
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
    <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
      <CardContent className='p-4 space-y-4'>
        <div className='space-y-3'>
          <Label className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
            {props.t('editTools', 'studio')}
          </Label>
          <div className='flex gap-2 w-full'>
            <Button
              variant={props.editMode === 'view' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('view')}
              className={`flex-1 h-9 text-xs transition-all ${
                props.editMode === 'view'
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <MousePointer2 className='h-3.5 w-3.5 mr-1.5' />
              {props.t('view', 'studio')}
            </Button>
            <Button
              variant={props.editMode === 'add' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('add')}
              className={`flex-1 h-9 text-xs transition-all ${
                props.editMode === 'add'
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <Plus className='h-3.5 w-3.5 mr-1.5' />
              {props.t('add', 'studio')}
            </Button>
            <Button
              variant={props.editMode === 'remove' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('remove')}
              className={`flex-1 h-9 text-xs transition-all ${
                props.editMode === 'remove'
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <Minus className='h-3.5 w-3.5 mr-1.5' />
              {props.t('remove', 'studio')}
            </Button>
          </div>
        </div>

        <div className='space-y-3'>
          <Label className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
            {props.t('viewOptions', 'studio')}
          </Label>
          <div className='flex gap-2 w-full'>
            <Button
              variant={props.viewMode === 'all' ? 'default' : 'outline'}
              size='sm'
              onClick={props.showAllGroups}
              className={`flex-1 h-9 text-xs transition-all ${
                props.viewMode === 'all'
                  ? 'bg-slate-700 text-white border-0 shadow-lg'
                  : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <Eye className='h-3.5 w-3.5 mr-1.5' />
              {props.t('allGroups', 'studio')}
            </Button>
            <Button
              variant={props.viewMode === 'group' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.navigateGroup('next')}
              className={`flex-1 h-9 text-xs transition-all ${
                props.viewMode === 'group'
                  ? 'bg-slate-700 text-white border-0 shadow-lg'
                  : 'bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <EyeOff className='h-3.5 w-3.5 mr-1.5' />
              {props.t('singleGroup', 'studio')}
            </Button>
          </div>
        </div>

        {props.viewMode === 'group' && (
          <div className='space-y-3 pt-2 border-t border-slate-800'>
            <Label className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
              {props.t('groupNavigation', 'studio')}
            </Label>
            <div className='flex gap-2 w-full items-center'>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('prev')}
                className='h-9 w-9 bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              >
                <ChevronLeft className='h-4 w-4' />
              </Button>
              <div className='flex-1 text-center text-[10px] font-black text-indigo-300 uppercase tracking-widest p-2 bg-indigo-500/5 rounded-lg border border-indigo-500/20'>
                {(props.selectedGroupIndex ?? 0) + 1} / {props.length}
              </div>
              <Button
                size='icon'
                variant='outline'
                onClick={() => props.navigateGroup('next')}
                className='h-9 w-9 bg-slate-950/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
              >
                <ChevronRight className='h-4 w-4' />
              </Button>
              <Button
                size='icon'
                variant='secondary'
                onClick={props.playGroup}
                className='h-9 w-9 bg-indigo-600 text-white hover:bg-indigo-500 border-0 shadow-lg shadow-indigo-500/20'
              >
                <Play className='h-3.5 w-3.5 fill-current' />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
