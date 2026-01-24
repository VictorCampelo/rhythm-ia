'use client';

import { useGameResults } from '@/hooks/use-gam-results';
import { GameResult } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, Monitor, Smartphone, Zap } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

interface ExperimentalGameHistoryProps {
  variant?: 'default' | 'compact';
}

export function ExperimentalGameHistory({
  variant = 'default',
}: ExperimentalGameHistoryProps) {
  const { t } = useIntl();
  const { fetchGameHistory, historyLoading, isAuthenticated } =
    useGameResults();
  const [history, setHistory] = useState<GameResult[]>([]);
  const [type, setType] = useState<'history' | 'best'>('history');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const isCompact = variant === 'compact';
  const limit = isCompact ? 3 : 5;

  const loadHistory = useCallback(
    async (newPage: number, historyType: 'history' | 'best') => {
      if (newPage === 1) {
        setInitialLoading(true);
      }

      try {
        const response = await fetchGameHistory(historyType, newPage, limit);

        if (response.success && response.data) {
          setHistory(
            Array.isArray(response.data)
              ? response.data
              : response.data.results || []
          );
          setTotal(
            response.meta?.pagination?.total || response.data.total || 0
          );
        } else if (response.data || response.results) {
          setHistory(
            Array.isArray(response.data)
              ? response.data
              : response.results || []
          );
          setTotal(response.total || 0);
        } else {
          setHistory([]);
          setTotal(0);
        }
        setPage(newPage);
      } catch (error) {
        console.error('Failed to load game history', error);
        setHistory([]);
        setTotal(0);
      } finally {
        setInitialLoading(false);
      }
    },
    [fetchGameHistory, limit]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setHistory([]);
      setTotal(0);
      setInitialLoading(false);
      return;
    }
    loadHistory(1, type);
  }, [type, isAuthenticated, loadHistory]);

  const totalPages = Math.ceil(total / limit);

  const getPlatformIcon = (result: GameResult) => {
    const platform = result.deviceInfo?.platform;
    const deviceType = result.deviceInfo?.deviceType;

    if (!platform) return <Monitor className='w-4 h-4 text-slate-400' />;
    if (
      platform === 'mobile' ||
      deviceType?.includes('Android') ||
      deviceType?.includes('iPhone')
    ) {
      return <Smartphone className='w-4 h-4 text-slate-400' />;
    }
    return <Monitor className='w-4 h-4 text-slate-400' />;
  };

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTypeChange = (newType: 'history' | 'best') => {
    setType(newType);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      loadHistory(newPage, type);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`bg-gradient-to-br from-cyan-400/35 via-blue-500/30 to-indigo-800/40 backdrop-blur-xl ${
        isCompact ? 'rounded-lg p-2' : 'rounded-xl p-3'
      } border-2 border-cyan-400/50 shadow-xl relative overflow-hidden flex flex-col w-full lg:h-full`}
    >
      {/* Animated Background */}
      <motion.div
        animate={{
          opacity: [0.15, 0.25, 0.15],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-blue-400/20 to-indigo-400/20'
      />

      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        {/* Header */}
        <div className='flex justify-between items-center mb-2 flex-shrink-0'>
          <h2
            className={`${isCompact ? 'text-xs' : 'text-sm'} font-bold text-white`}
          >
            {t('title', 'gameHistory')}
          </h2>
          <div className='flex gap-2'>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTypeChange('history')}
              disabled={initialLoading || historyLoading}
              className={`px-3 ${
                isCompact ? 'py-1 text-[10px]' : 'py-1.5 text-xs'
              } rounded-lg font-semibold transition-all ${
                type === 'history'
                  ? 'bg-cyan-400/45 text-cyan-100 border-2 border-cyan-300/70 shadow-lg'
                  : 'bg-slate-800/50 text-slate-400 border-2 border-slate-700/50 hover:bg-slate-700/50'
              }`}
            >
              {initialLoading || historyLoading ? (
                <div className='w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto' />
              ) : (
                t('history', 'gameHistory')
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTypeChange('best')}
              disabled={initialLoading || historyLoading}
              className={`px-3 ${
                isCompact ? 'py-1 text-[10px]' : 'py-1.5 text-xs'
              } rounded-lg font-semibold transition-all ${
                type === 'best'
                  ? 'bg-cyan-400/45 text-cyan-100 border-2 border-cyan-300/70 shadow-lg'
                  : 'bg-slate-800/50 text-slate-400 border-2 border-slate-700/50 hover:bg-slate-700/50'
              }`}
            >
              {initialLoading || historyLoading ? (
                <div className='w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto' />
              ) : (
                t('best', 'gameHistory')
              )}
            </motion.button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className='flex-1 overflow-y-auto min-h-0 space-y-2 pr-1'>
          {initialLoading || historyLoading ? (
            <div className='space-y-2'>
              {[...new Array(limit)].map((_, i) => (
                <div
                  key={i}
                  className='h-16 bg-slate-800/50 rounded-xl animate-pulse'
                />
              ))}
            </div>
          ) : history.length === 0 ? (
            <p className='text-slate-400 text-center py-4 text-sm'>
              {t('noGamesFound', 'gameHistory')}
            </p>
          ) : (
            <div className='space-y-2'>
              <AnimatePresence mode='popLayout'>
                {history.map((result, index) => (
                  <GameResultItem
                    key={result.id}
                    result={result}
                    getPlatformIcon={getPlatformIcon}
                    formatDuration={formatDuration}
                    t={t}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className='flex justify-between items-center mt-1.5 pt-1.5 border-t border-slate-700/30 flex-shrink-0'>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1 || historyLoading}
              className={`px-2.5 py-1 bg-slate-800/50 text-slate-300 rounded-lg ${
                isCompact ? 'text-[10px]' : 'text-xs'
              } font-semibold border border-slate-700/50 hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all`}
            >
              {t('previous', 'gameHistory')}
            </motion.button>
            <span
              className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-slate-400`}
            >
              {t('pageOf', 'gameHistory')
                .replace('{page}', page.toString())
                .replace('{totalPages}', totalPages.toString())}
            </span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages || historyLoading}
              className={`px-2.5 py-1 bg-slate-800/50 text-slate-300 rounded-lg ${
                isCompact ? 'text-[10px]' : 'text-xs'
              } font-semibold border border-slate-700/50 hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all`}
            >
              {t('next', 'gameHistory')}
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function GameResultItem({
  result,
  getPlatformIcon,
  formatDuration,
  t,
  index,
}: {
  result: GameResult;
  getPlatformIcon: (result: GameResult) => React.ReactNode;
  formatDuration: (seconds: number) => string;
  t: any;
  index: number;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: index * 0.05 }}
      className='border-2 border-slate-700/30 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors overflow-hidden'
    >
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setIsOpen(!isOpen)}
        className='w-full text-left p-2'
      >
        <div className='flex justify-between items-center'>
          <div className='flex items-center gap-3 min-w-0 flex-1'>
            {getPlatformIcon(result)}
            <div className='min-w-0 flex-1 overflow-hidden'>
              <p
                className='font-semibold text-white truncate max-w-[200px] md:max-w-[260px]'
                title={result.songName}
              >
                {result.songName}
              </p>
              <p className='text-xs text-slate-400 truncate'>
                {new Date(result.playedAt).toLocaleString()}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <div className='text-right'>
              <p className='font-bold text-lg text-indigo-400'>
                {result.score.toLocaleString()}
              </p>
              <p className='text-xs text-green-400'>
                {result.accuracy?.toFixed(1) ?? '0.0'}%
              </p>
            </div>
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className='w-5 h-5 text-slate-400' />
            </motion.div>
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='px-4 pb-4 text-sm overflow-hidden'
          >
            <div className='mt-2 pt-4 border-t border-slate-700/30 grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <p className='font-semibold text-white flex items-center gap-1.5'>
                  <Zap className='w-4 h-4 text-yellow-400' />
                  {t('performance', 'gameHistory')}
                </p>
                <ul className='pl-5 space-y-1 text-slate-400 text-xs'>
                  <li>
                    {t('perfect', 'gameHistory')}: {result.notes?.perfect ?? 0}
                  </li>
                  <li>
                    {t('good', 'gameHistory')}: {result.notes?.good ?? 0}
                  </li>
                  <li>
                    {t('missed', 'gameHistory')}: {result.notes?.miss ?? 0}
                  </li>
                  <li>
                    {t('maxCombo', 'gameHistory')}: {result.maxCombo ?? 0}x
                  </li>
                </ul>
              </div>
              <div className='space-y-2'>
                <p className='font-semibold text-white flex items-center gap-1.5'>
                  <Clock className='w-4 h-4 text-sky-400' />
                  {t('session', 'gameHistory')}
                </p>
                <ul className='pl-5 space-y-1 text-slate-400 text-xs'>
                  <li>
                    {t('duration', 'gameHistory')}:{' '}
                    {formatDuration(result.duration)}
                  </li>
                  <li>
                    {t('difficulty', 'gameHistory')}:{' '}
                    <span className='capitalize'>{result.difficulty}</span>
                  </li>
                </ul>
              </div>
            </div>
            {result.deviceInfo && (
              <div className='mt-4 pt-4 border-t border-slate-700/30 space-y-2'>
                <p className='font-semibold text-white flex items-center gap-1.5'>
                  <Monitor className='w-4 h-4 text-slate-400' />
                  {t('device', 'gameHistory')}
                </p>
                <ul className='pl-5 space-y-1 text-slate-400 text-xs'>
                  <li>
                    {result.deviceInfo.deviceType} ({result.deviceInfo.platform}
                    )
                  </li>
                  <li>
                    {result.deviceInfo.screenResolution} (
                    {result.deviceInfo.viewportSize})
                  </li>
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
