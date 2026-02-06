'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ChevronRight,
  Cpu,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SYSTEM_LOGS = [
  'Initializing Rhyffy Core...',
  'Neural Audio Engine: ONLINE',
  'Frequency Analysis: 99.8% Precision',
  'Kinetic Feedback Loop: STABLE',
  'Analyzing ecosystem metadata...',
  'Loading community mastering logs...',
  'RHYFFY System v2.6.4 build-7780',
];

const SYSTEM_SPECS = [
  { label: 'Audio Engine', value: 'Neural-Freq v2 Beta' },
  { label: 'Latency', value: '2.4ms (Calculated)' },
  { label: 'Sync Engine', value: 'PTP Hyper-Clock' },
  { label: 'AI Model', value: 'Kinetic-GPT Custom' },
];

export default function TerminalPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [command, setCommand] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < SYSTEM_LOGS.length) {
        setLogs(prev => [...prev, SYSTEM_LOGS[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;

    setLogs(prev => [
      ...prev,
      `> ${command}`,
      'Command executing...',
      'Access denied: Root privileges required.',
    ]);
    setCommand('');
  };

  return (
    <div className='min-h-screen bg-black text-primary selection:bg-primary/30 p-4 md:p-8 pt-24'>
      <div className='max-w-6xl mx-auto h-[80vh] grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Main Terminal Area */}
        <div className='lg:col-span-2 flex flex-col bg-slate-950 border border-primary/20 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.1)]'>
          <div className='bg-primary/10 border-b border-primary/20 p-4 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <TerminalIcon size={18} />
              <span className='text-xs font-black tracking-widest uppercase'>
                System Terminal
              </span>
            </div>
            <div className='flex gap-2'>
              <div className='w-2 h-2 rounded-full bg-red-500/50' />
              <div className='w-2 h-2 rounded-full bg-yellow-500/50' />
              <div className='w-2 h-2 rounded-full bg-green-500/50' />
            </div>
          </div>

          <div
            ref={scrollRef}
            className='flex-1 p-6 font-mono text-sm space-y-2 overflow-y-auto custom-scrollbar'
          >
            <AnimatePresence>
              {logs.map((log, i) => {
                if (!log || typeof log !== 'string') return null;

                let colorClass = 'text-primary/70';
                if (log.startsWith('>')) colorClass = 'text-white';
                if (log.includes('error')) colorClass = 'text-red-400';

                return (
                  <motion.div
                    key={`${i}-${log.substring(0, 10)}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={colorClass}
                  >
                    <span className='opacity-30 mr-2'>
                      [{new Date().toLocaleTimeString()}]
                    </span>
                    {log}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <form
            onSubmit={handleCommand}
            className='bg-black/50 border-t border-primary/20 p-4 flex items-center gap-3'
          >
            <ChevronRight size={18} />
            <input
              type='text'
              value={command}
              onChange={e => setCommand(e.target.value)}
              className='bg-transparent border-none outline-none flex-1 text-sm font-mono text-white placeholder:text-primary/20'
              placeholder='Enter system command...'
            />
          </form>
        </div>

        {/* System Diagnostics */}
        <div className='space-y-6'>
          <div className='bg-slate-950 border border-white/5 rounded-2xl p-6 space-y-6'>
            <h3 className='text-xs font-black tracking-[0.3em] text-white/30 uppercase flex items-center gap-2'>
              <Cpu size={14} /> System Health
            </h3>
            <div className='space-y-4'>
              {SYSTEM_SPECS.map(spec => (
                <div
                  key={spec.label}
                  className='flex justify-between items-center bg-white/[0.02] p-3 rounded-lg border border-white/5'
                >
                  <span className='text-[10px] uppercase font-bold text-white/20 tracking-widest'>
                    {spec.label}
                  </span>
                  <span className='text-[11px] font-black text-white'>
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='bg-slate-950 border border-white/5 rounded-2xl p-6 space-y-6'>
            <h3 className='text-xs font-black tracking-[0.3em] text-white/30 uppercase flex items-center gap-2'>
              <Activity size={14} /> Neural Pulse
            </h3>
            <div className='h-32 flex items-end gap-1 px-2'>
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.div
                  key={`pulse-${i}`}
                  animate={{
                    height: [
                      `${20 + Math.random() * 60}%`,
                      `${30 + Math.random() * 70}%`,
                      `${20 + Math.random() * 60}%`,
                    ],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1 + Math.random(),
                    ease: 'easeInOut',
                  }}
                  className='flex-1 bg-primary/20 rounded-t-sm'
                />
              ))}
            </div>
            <p className='text-[9px] text-center font-bold text-primary/40 uppercase tracking-[0.4em]'>
              Frequency Real-Time Analysis
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
