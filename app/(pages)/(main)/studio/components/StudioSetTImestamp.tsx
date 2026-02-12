import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, Clock, Plus, Trash2, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function StudioSetTimeStamp(props: {
  t: (key: string, namespace?: string) => string;
  isViewportMobile: boolean;
  timestamps: number[];
  generationResult: any;
  selectedGroupIndex: number | null;
  selectGroup: (index: number) => void;
  removeTimestamp: (index: number) => void;
  recordTimestamp: () => void;
}) {
  const [lastEntryIdx, setLastEntryIdx] = useState<number | null>(null);

  useEffect(() => {
    if (props.timestamps.length > 0) {
      setLastEntryIdx(props.timestamps.length - 1);
      const timer = setTimeout(() => setLastEntryIdx(null), 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [props.timestamps.length]);

  return (
    <div className='h-full flex flex-col bg-slate-950/20 backdrop-blur-xl border-l border-white/5'>
      {/* HEADER SECTION */}
      <div className='flex items-center justify-between px-5 py-3 border-b border-white/5 bg-slate-900/40'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-2'>
            <div className='relative'>
              <Clock className='w-4 h-4 text-indigo-400' />
              <div className='absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse border border-slate-900' />
            </div>
            <h3 className='text-[10px] font-black text-white uppercase tracking-[0.2em]'>
              {props.t('recordedTimestamps', 'studio')}
            </h3>
            <Badge
              variant='outline'
              className='h-4 px-1.5 text-[9px] bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black'
            >
              {props.timestamps.length}
            </Badge>
          </div>

          {props.generationResult && (
            <div className='flex items-center gap-2 border-l border-white/10 pl-4'>
              <Activity className='w-4 h-4 text-emerald-400' />
              <h3 className='text-[10px] font-black text-white uppercase tracking-[0.2em]'>
                {props.t('generatedPoints', 'studio')}
              </h3>
              <Badge
                variant='outline'
                className='h-4 px-1.5 text-[9px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-black'
              >
                {props.generationResult.groups.length}
              </Badge>
            </div>
          )}
        </div>

        <Button
          variant='outline'
          size='sm'
          onClick={props.recordTimestamp}
          className='h-7 px-3 bg-indigo-600/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all group/tap'
        >
          <Plus className='w-3 h-3 mr-1.5 group-hover/tap:rotate-90 transition-transform' />
          <span className='text-[8px] font-black uppercase tracking-widest mr-2'>
            Tap Beat
          </span>
          <kbd className='hidden md:block px-1 py-0 bg-slate-800 text-[7px] border border-white/10 rounded font-mono group-hover/tap:bg-white group-hover/tap:text-indigo-600 transition-colors'>
            SPACE
          </kbd>
        </Button>
      </div>

      <div className='flex-1 flex min-h-0'>
        {/* LEFT: TIMESTAMPS LIST */}
        <div className='w-56 border-r border-white/5 flex flex-col bg-black/20'>
          <div className='p-2 px-4 border-b border-white/5 bg-white/5'>
            <span className='text-[8px] font-bold text-slate-500 uppercase tracking-widest'>
              Manual Sync Log
            </span>
          </div>
          <ScrollArea className='flex-1'>
            <div className='p-2 space-y-1'>
              {[...props.timestamps].reverse().map((time, revIdx) => {
                const index = props.timestamps.length - 1 - revIdx;
                const isNew = lastEntryIdx === index;
                return (
                  <div
                    key={`${index}-${time}`}
                    className={`flex justify-between items-center px-3 py-1.5 rounded-lg transition-all group/item ${
                      isNew
                        ? 'bg-indigo-500/20 border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.2)] scale-[1.02]'
                        : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className='flex items-center gap-2'>
                      <span className='text-[9px] text-slate-600 font-black min-w-[20px]'>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className='flex flex-col'>
                        <span
                          className={`text-[10px] font-mono font-bold transition-colors ${isNew ? 'text-indigo-400' : 'text-slate-300 group-hover/item:text-white'}`}
                        >
                          {time.toFixed(3)}s
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => props.removeTimestamp(index)}
                      className='opacity-0 group-hover/item:opacity-100 p-1 hover:bg-red-500/20 rounded-md transition-all text-red-500/60 hover:text-red-400'
                    >
                      <Trash2 className='w-3 h-3' />
                    </button>
                  </div>
                );
              })}
              {props.timestamps.length === 0 && (
                <div className='py-12 flex flex-col items-center justify-center opacity-30'>
                  <Zap className='w-8 h-8 text-slate-500 mb-2' />
                  <p className='text-[10px] text-slate-500 font-bold uppercase tracking-widest'>
                    Waiting for input
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* RIGHT: GROUPS GRID */}
        <div className='flex-1 flex flex-col min-w-0 bg-slate-950/40'>
          <div className='p-2 px-4 border-b border-white/5 bg-white/5 flex justify-between items-center'>
            <span className='text-[8px] font-bold text-slate-500 uppercase tracking-widest'>
              Sequence Analysis
            </span>
            {props.generationResult && (
              <span className='text-[8px] font-bold text-indigo-400 uppercase tracking-widest'>
                {props.generationResult.groups.length} Segments Detected
              </span>
            )}
          </div>
          <ScrollArea className='flex-1'>
            <div className='p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'>
              {props.generationResult?.groups.map(
                (group: any[], groupIndex: number) => (
                  <button
                    type='button'
                    key={`${groupIndex}-${group[0].groupId}`}
                    onClick={() => props.selectGroup(groupIndex)}
                    className={`group/card flex flex-col gap-2 p-3 rounded-xl border transition-all relative overflow-hidden ${
                      props.selectedGroupIndex === groupIndex
                        ? 'bg-indigo-600/10 border-indigo-500/50 shadow-lg shadow-indigo-500/10'
                        : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {/* Background Glow */}
                    {props.selectedGroupIndex === groupIndex && (
                      <div className='absolute top-0 right-0 w-16 h-16 bg-indigo-500/20 blur-2xl -mr-8 -mt-8 rounded-full' />
                    )}

                    <div className='flex items-center justify-between relative z-10'>
                      <div className='flex items-center gap-2'>
                        <div
                          className='w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor]'
                          style={{
                            color: group[0]?.color,
                            backgroundColor: group[0]?.color,
                          }}
                        />
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider transition-colors ${props.selectedGroupIndex === groupIndex ? 'text-white' : 'text-slate-400 group-hover/card:text-white'}`}
                        >
                          G-{groupIndex + 1}
                        </span>
                      </div>
                      <Badge
                        variant='outline'
                        className='text-[8px] px-1 h-3.5 font-mono border-white/10 text-slate-500'
                      >
                        {(group[0]?.time / 1000).toFixed(2)}s
                      </Badge>
                    </div>

                    <div className='flex items-center gap-1.5 relative z-10'>
                      <div className='flex -space-x-1.5'>
                        {group.slice(0, 3).map((point, i) => (
                          <div
                            key={point.id}
                            className='w-5 h-5 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-[7px] font-black text-white/50 relative'
                            style={{ zIndex: 10 - i }}
                          >
                            {point.number}
                          </div>
                        ))}
                      </div>
                      {group.length > 3 && (
                        <span className='text-[8px] font-bold text-slate-500'>
                          +{group.length - 3} notes
                        </span>
                      )}
                    </div>

                    {/* Progress Bar mockup */}
                    <div className='w-full h-0.5 bg-white/5 rounded-full mt-1 relative z-10'>
                      <div
                        className='h-full bg-indigo-500 transition-all'
                        style={{
                          width: `${(group.length / 10) * 100}%`,
                          boxShadow: '0 0 5px #6366f1',
                        }}
                      />
                    </div>
                  </button>
                )
              )}
              {!props.generationResult && (
                <div className='col-span-full py-20 flex flex-col items-center justify-center opacity-20'>
                  <Activity className='w-12 h-12 text-slate-500 mb-4' />
                  <p className='text-xs font-black uppercase tracking-[0.3em] text-slate-500'>
                    Ready for analysis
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
