'use client';

import {
  AudioStats,
  ClickablePoint,
  GenerationSettings,
} from '@/lib/types/game-canvas-types';
import { useEffect, useRef } from 'react';

import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';

interface AudioSpectrumVisualizerProps {
  stats: AudioStats;
  settings: GenerationSettings;
  points?: ClickablePoint[];
  groups?: ClickablePoint[][];
  selectedGroupIndex?: number | null;
  selectedPointId?: string | null;
  onSettingChange: (key: keyof GenerationSettings, value: number) => void;
  onShiftGroupTime?: (groupId: string, offsetMs: number) => void;
  onDeleteGroup?: () => void;
  onPointClick?: (pointId: string) => void;
  onRemovePoint?: (pointId: string) => void;
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  isRegenerating?: boolean;
}

export function AudioSpectrumVisualizer({
  stats,
  settings,
  points = [],
  groups = [],
  selectedGroupIndex = null,
  selectedPointId = null,
  onSettingChange,
  onShiftGroupTime,
  onDeleteGroup,
  onPointClick,
  onRemovePoint,
  audioRef,
  isRegenerating = false,
}: AudioSpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef<
    'sensitivity' | 'seek' | 'bass' | 'mid' | 'treble' | null
  >(null);

  // Constants for rendering
  const V_MARGIN = 20;

  const getSensitivityY = (
    sens: number,
    height: number,
    fluxMax: number,
    stats: AudioStats
  ) => {
    const baseThresh = stats.flux.median + stats.flux.std * 0.25;
    const currentThresh = baseThresh / (sens || 1.0);
    const useHeight = height - V_MARGIN * 2;
    return height - V_MARGIN - (currentThresh / (fluxMax || 1)) * useHeight;
  };

  const getSensitivityFromY = (
    y: number,
    height: number,
    fluxMax: number,
    stats: AudioStats
  ) => {
    const useHeight = height - V_MARGIN * 2;
    const threshRatio = (height - V_MARGIN - y) / useHeight;
    const targetThresh = threshRatio * fluxMax;
    const baseThresh = stats.flux.median + stats.flux.std * 0.25;
    return Math.max(0.1, Math.min(3.0, baseThresh / targetThresh));
  };

  const getBandY = (val: number, height: number) => {
    const useHeight = height - V_MARGIN * 2;
    return height - V_MARGIN - (val || 0.5) * useHeight;
  };

  const getBandValFromY = (y: number, height: number) => {
    const useHeight = height - V_MARGIN * 2;
    return Math.max(0, Math.min(1, (height - V_MARGIN - y) / useHeight));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { history, flux } = stats;
    const width = canvas.width;
    const height = canvas.height;
    const duration = audioRef?.current?.duration || 0;
    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient Background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // 0. Draw Group Zones with Ambient Glow
      if (groups.length > 0 && duration > 0) {
        groups.forEach((group, idx) => {
          if (group.length === 0) return;
          const startX = (group[0].time / 1000 / duration) * width;
          const endX = (group[group.length - 1].time / 1000 / duration) * width;
          const isSelected = selectedGroupIndex === idx;

          if (isSelected) {
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, 'rgba(99, 102, 241, 0.05)');
            gradient.addColorStop(0.5, 'rgba(99, 102, 241, 0.12)');
            gradient.addColorStop(1, 'rgba(99, 102, 241, 0.05)');
            ctx.fillStyle = gradient;
            ctx.fillRect(startX, 0, Math.max(4, endX - startX), height);

            ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
            ctx.lineWidth = 1;
            ctx.strokeRect(startX, 0, Math.max(4, endX - startX), height);
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
            ctx.fillRect(startX, 0, Math.max(1, endX - startX), height);
          }
        });
      }

      // Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const drawSignal = (
        data: number[],
        color: string,
        maxVal: number,
        opacity: number = 0.5,
        fill: boolean = false
      ) => {
        if (!data || data.length === 0) return;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = opacity;

        const step = width / (data.length - 1);
        const useHeight = height - V_MARGIN * 2;

        for (let i = 0; i < data.length; i++) {
          const x = i * step;
          const y = height - V_MARGIN - (data[i] / (maxVal || 1)) * useHeight;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (fill) {
          ctx.lineTo(width, height - V_MARGIN);
          ctx.lineTo(0, height - V_MARGIN);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.globalAlpha = opacity * 0.12;
          ctx.fill();
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      };

      // 1. Note Indicators
      if (points.length > 0 && duration > 0) {
        points.forEach(p => {
          const x = (p.time / 1000 / duration) * width;
          if (x >= 0 && x <= width) {
            const isSelected = p.id === selectedPointId;
            ctx.fillStyle = isSelected ? '#a5b4fc' : 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(
              isSelected ? x - 1 : x - 0.5,
              0,
              isSelected ? 2 : 1,
              height
            );

            if (isSelected) {
              ctx.shadowBlur = 10;
              ctx.shadowColor = '#6366f1';
              ctx.fillRect(x - 1, 0, 2, height);
              ctx.shadowBlur = 0;
            }
          }
        });
      }

      // 2. Frequencies
      drawSignal(history.bass, '#f87171', 1.0, 0.35, true);
      drawSignal(history.mid, '#4ade80', 1.0, 0.35, true);
      drawSignal(history.treble, '#fbbf24', 1.0, 0.35, true);
      drawSignal(history.flux, '#818cf8', flux.max, 0.8);

      // 3. Global Thresholds
      const drawLine = (y: number, color: string, isDashed: boolean = true) => {
        if (isNaN(y)) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        if (isDashed) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      };

      drawLine(getBandY(settings.bassThreshold || 0.3, height), '#ef4444');
      drawLine(getBandY(settings.midThreshold || 0.3, height), '#10b981');
      drawLine(getBandY(settings.trebleThreshold || 0.3, height), '#f59e0b');
      drawLine(
        getSensitivityY(settings.onsetSensitivity, height, flux.max, stats),
        '#6366f1',
        false
      );

      // 4. Playhead
      if (audioRef?.current && duration > 0) {
        const currentTime = audioRef.current.currentTime;
        const playheadX = (currentTime / duration) * width;
        if (!isNaN(playheadX)) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(playheadX, 0);
          ctx.lineTo(playheadX, height);
          ctx.stroke();

          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(currentTime.toFixed(2) + 's', playheadX + 8, 15);
        }
      }

      if (isRegenerating) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
        ctx.fillRect(0, 0, width, height);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (width / rect.width);
      const y = (e.clientY - rect.top) * (height / rect.height);

      const by = getBandY(settings.bassThreshold || 0.3, height);
      const my = getBandY(settings.midThreshold || 0.3, height);
      const ty = getBandY(settings.trebleThreshold || 0.3, height);
      const sy = getSensitivityY(
        settings.onsetSensitivity,
        height,
        flux.max,
        stats
      );

      // Check for point clicks
      if (onPointClick && duration > 0) {
        const CLICK_THRESH = 10;
        for (const p of points) {
          const px = (p.time / 1000 / duration) * width;
          if (Math.abs(x - px) < CLICK_THRESH) {
            onPointClick(p.id);
            return;
          }
        }
      }

      if (x < 60) {
        if (Math.abs(y - by) < 15) {
          isDraggingRef.current = 'bass';
          return;
        }
        if (Math.abs(y - my) < 15) {
          isDraggingRef.current = 'mid';
          return;
        }
        if (Math.abs(y - ty) < 15) {
          isDraggingRef.current = 'treble';
          return;
        }
      }

      if (Math.abs(y - sy) < 15) {
        isDraggingRef.current = 'sensitivity';
        return;
      }

      isDraggingRef.current = 'seek';
      if (audioRef?.current) {
        audioRef.current.currentTime = (x / width) * audioRef.current.duration;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const y = (e.clientY - rect.top) * (height / rect.height);
      const x = (e.clientX - rect.left) * (width / rect.width);

      if (isDraggingRef.current === 'sensitivity') {
        onSettingChange(
          'onsetSensitivity',
          Number(getSensitivityFromY(y, height, flux.max, stats).toFixed(2))
        );
      } else if (isDraggingRef.current === 'seek') {
        if (audioRef?.current) {
          audioRef.current.currentTime =
            Math.max(0, Math.min(1, x / width)) * audioRef.current.duration;
        }
      } else if (['bass', 'mid', 'treble'].includes(isDraggingRef.current)) {
        onSettingChange(
          `${isDraggingRef.current}Threshold` as any,
          Number(getBandValFromY(y, height).toFixed(2))
        );
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = null;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    stats,
    settings,
    onSettingChange,
    audioRef,
    isRegenerating,
    points,
    groups,
    selectedGroupIndex,
    selectedPointId,
    onPointClick,
  ]);

  const duration = audioRef?.current?.duration || 1;
  const currentGroup =
    selectedGroupIndex !== null ? groups[selectedGroupIndex] : null;
  const selectedPoint = selectedPointId
    ? points.find(p => p.id === selectedPointId)
    : null;

  const handleAddNote = () => {
    if (!currentGroup || !audioRef?.current) return;
    const time = audioRef.current.currentTime * 1000;
    const event = new CustomEvent('addPointAtTime', { detail: { time } });
    window.dispatchEvent(event);
  };

  return (
    <div className='relative rounded-xl border border-white/10 shadow-2xl bg-slate-950 group'>
      <canvas
        ref={canvasRef}
        width={800}
        height={150}
        className='w-full h-[150px] select-none block cursor-crosshair rounded-xl'
      />

      {/* PERSISTENT TIME READOUT (Top Right) */}
      <div className='absolute top-2 right-3 px-2 py-0.5 bg-black/40 backdrop-blur-md border border-white/10 rounded-md pointer-events-none'>
        <span className='text-[10px] font-mono font-bold text-white/70'>
          {audioRef?.current?.currentTime.toFixed(2) || '0.00'}s /{' '}
          {audioRef?.current?.duration.toFixed(2) || '0.00'}s
        </span>
      </div>

      {/* NOTE ACTION HUD (Prominent Floating) */}
      {selectedPoint && (
        <div
          className='absolute p-1 bg-white border border-indigo-600 rounded-full shadow-2xl flex items-center gap-1 animate-in fade-in zoom-in duration-200 z-[70]'
          style={{
            left: `${(selectedPoint.time / 1000 / duration) * 100}%`,
            top: '20px',
            transform: 'translateX(-50%)',
          }}
        >
          <div className='bg-indigo-600 px-2 py-0.5 rounded-full'>
            <span className='text-[8px] font-black text-white whitespace-nowrap uppercase'>
              Note Ref
            </span>
          </div>
          <button
            onClick={() => onRemovePoint?.(selectedPoint.id)}
            className='p-1.5 bg-red-500 hover:bg-red-600 rounded-full transition-all active:scale-90'
            title='Remove Individual Note'
          >
            <Trash2 className='w-4 h-4 text-white' />
          </button>
        </div>
      )}

      {/* GROUP ACTIONS HUD WITH ANALYZER TUNER */}
      {currentGroup && currentGroup.length > 0 && (
        <div
          className='absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 p-3 bg-slate-900/95 border border-indigo-500/30 rounded-2xl backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] animate-in fade-in slide-in-from-top-4 duration-500 z-50 overflow-visible'
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className='flex items-center justify-between w-full border-b border-white/5 pb-2'>
            <div className='flex flex-col'>
              <span className='text-[7px] font-black text-indigo-400 uppercase tracking-widest'>
                Tuning Module
              </span>
              <div className='flex items-center gap-1.5'>
                <div className='w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981] animate-pulse' />
                <span className='text-[10px] font-black text-white'>
                  GROUP {selectedGroupIndex! + 1}
                </span>
              </div>
            </div>
            <div className='flex gap-1'>
              <button
                onClick={() => onShiftGroupTime?.(currentGroup[0].groupId, -50)}
                className='p-1 hover:bg-white/10 rounded-md transition-colors'
                title='Nudge Left'
              >
                <ChevronLeft className='w-4 h-4 text-slate-400' />
              </button>
              <button
                onClick={() => onShiftGroupTime?.(currentGroup[0].groupId, 50)}
                className='p-1 hover:bg-white/10 rounded-md transition-colors'
                title='Nudge Right'
              >
                <ChevronRight className='w-4 h-4 text-slate-400' />
              </button>
            </div>
          </div>

          {/* Compact Mixer Sliders */}
          <div className='flex gap-4 px-1 py-1'>
            {[
              {
                key: 'onsetSensitivity',
                label: 'SENS',
                color: '#6366f1',
                min: 0.1,
                max: 3.0,
              },
              {
                key: 'bassThreshold',
                label: 'BASS',
                color: '#f87171',
                min: 0,
                max: 1.0,
              },
              {
                key: 'midThreshold',
                label: 'MID',
                color: '#4ade80',
                min: 0,
                max: 1.0,
              },
              {
                key: 'trebleThreshold',
                label: 'TREB',
                color: '#fbbf24',
                min: 0,
                max: 1.0,
              },
            ].map(item => (
              <div
                key={item.key}
                className='flex flex-col items-center gap-1 group/slider'
              >
                <div className='h-12 w-1.5 bg-black/40 rounded-full relative overflow-hidden'>
                  <div
                    className='absolute bottom-0 w-full transition-all duration-300'
                    style={{
                      height: `${((((settings[item.key as keyof GenerationSettings] as number) || 0) - item.min) / (item.max - item.min)) * 100}%`,
                      backgroundColor: item.color,
                      boxShadow: `0 0 10px ${item.color}`,
                    }}
                  />
                  <input
                    type='range'
                    min={item.min}
                    max={item.max}
                    step={0.02}
                    value={
                      settings[item.key as keyof GenerationSettings] as number
                    }
                    onChange={e =>
                      onSettingChange(
                        item.key as keyof GenerationSettings,
                        parseFloat(e.target.value)
                      )
                    }
                    className='absolute inset-0 w-full h-full opacity-0 cursor-pointer orientation-vertical'
                    style={{ appearance: 'slider-vertical' as any }}
                  />
                </div>
                <span className='text-[6px] font-black text-slate-500 uppercase'>
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className='flex items-center gap-2 pt-1 mt-1 border-t border-white/5 w-full justify-between'>
            <div className='flex items-center gap-1'>
              <button
                onClick={handleAddNote}
                className='flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all border border-emerald-500/20 group/add'
              >
                <Plus className='w-3 h-3 group-hover/add:scale-125 transition-transform' />
                <span className='text-[8px] font-bold uppercase'>Add Note</span>
              </button>
            </div>
            <button
              onClick={() => onDeleteGroup?.()}
              className='p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors'
              title='Clear Group Data'
            >
              <Trash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        </div>
      )}

      {/* EMPTY STATE HELP */}
      {!groups.length && !isRegenerating && (
        <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
          <div className='bg-black/40 backdrop-blur-md px-6 py-3 rounded-full border border-white/10 animate-pulse'>
            <span className='text-[10px] text-slate-300 font-black uppercase tracking-[0.4em]'>
              Initialization Sync...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
