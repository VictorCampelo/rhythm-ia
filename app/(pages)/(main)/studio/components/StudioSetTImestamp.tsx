import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, ListMusic } from 'lucide-react';

export default function StudioSetTimeStamp(props: {
  t: (key: string, namespace?: string) => string;
  isViewportMobile: boolean;
  timestamps: number[];
  generationResult: any;
  selectedGroupIndex: number;
  selectGroup: (index: number) => void;
}) {
  return (
    <div className='h-full flex flex-col bg-slate-900/40 backdrop-blur-sm'>
      <div className='flex items-center gap-6 px-4 py-2 border-b border-slate-800 bg-slate-800/20'>
        <div className='flex items-center gap-2'>
          <Clock className='w-4 h-4 text-indigo-400' />
          <h3 className='text-[10px] font-black text-white uppercase tracking-widest'>
            {props.t('recordedTimestamps', 'studio')}
          </h3>
          <Badge
            variant='secondary'
            className='h-4 px-1.5 text-[9px] bg-slate-800 text-slate-400 border-slate-700'
          >
            {props.timestamps.length}
          </Badge>
        </div>

        {props.generationResult && (
          <div className='flex items-center gap-2'>
            <ListMusic className='w-4 h-4 text-purple-400' />
            <h3 className='text-[10px] font-black text-white uppercase tracking-widest'>
              {props.t('generatedPoints', 'studio')}
            </h3>
            <Badge
              variant='secondary'
              className='h-4 px-1.5 text-[9px] bg-slate-800 text-slate-400 border-slate-700'
            >
              {props.generationResult.groups.length}
            </Badge>
          </div>
        )}
      </div>

      <div className='flex-1 flex min-h-0'>
        {/* Timestamps List */}
        <div className='w-48 border-r border-slate-800 flex flex-col'>
          <ScrollArea className='flex-1'>
            <div className='p-2 space-y-1'>
              {props.timestamps.map((time, index) => (
                <div
                  key={index + time}
                  className='flex justify-between items-center px-2 py-1 rounded hover:bg-slate-800/50 transition-colors group'
                >
                  <span className='text-[10px] text-slate-500 font-mono'>
                    #{index + 1}
                  </span>
                  <span className='text-[10px] text-slate-300 font-mono group-hover:text-indigo-400 transition-colors'>
                    {time.toFixed(3)}s
                  </span>
                </div>
              ))}
              {props.timestamps.length === 0 && (
                <div className='py-8 text-center'>
                  <p className='text-[10px] text-slate-600 italic'>
                    No beats recorded
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Groups List */}
        <div className='flex-1 flex flex-col min-w-0'>
          <ScrollArea className='flex-1'>
            <div className='p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2'>
              {props.generationResult?.groups.map(
                (group: any[], groupIndex: number) => (
                  <button
                    type='button'
                    key={groupIndex + group[0].groupId}
                    onClick={() => props.selectGroup(groupIndex)}
                    className={`flex flex-col gap-1.5 p-2 rounded-lg border text-left transition-all ${
                      props.selectedGroupIndex === groupIndex
                        ? 'bg-indigo-500/10 border-indigo-500/50 ring-1 ring-indigo-500/20'
                        : 'bg-slate-950/30 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30'
                    }`}
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <div className='flex items-center gap-1.5 min-w-0'>
                        <div
                          className='w-1.5 h-1.5 rounded-full flex-shrink-0'
                          style={{ backgroundColor: group[0]?.color }}
                        />
                        <span className='text-[10px] font-bold text-slate-200 truncate uppercase tracking-tight'>
                          Group {groupIndex + 1}
                        </span>
                      </div>
                      <span className='text-[9px] font-mono text-slate-500 flex-shrink-0'>
                        {(group[0]?.time / 1000).toFixed(1)}s
                      </span>
                    </div>

                    <div className='flex gap-1 overflow-hidden'>
                      {group.slice(0, 4).map(point => (
                        <div
                          key={point.id}
                          className='w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-[8px] font-bold text-slate-400 border border-slate-700/50'
                        >
                          {point.number}
                        </div>
                      ))}
                      {group.length > 4 && (
                        <div className='w-5 h-5 rounded bg-slate-900/50 flex items-center justify-center text-[8px] font-bold text-slate-600 border border-slate-800/50'>
                          +{group.length - 4}
                        </div>
                      )}
                    </div>
                  </button>
                )
              )}
              {!props.generationResult && (
                <div className='col-span-full py-12 text-center'>
                  <p className='text-xs text-slate-600'>
                    Generate groups to see them here
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
