import { Card, CardContent } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Award, Crown, Medal, Sparkles, Trophy, Users } from 'lucide-react';
import React from 'react';

interface FameHallProps {
  leaderboard?: any[];
}

const FameHall: React.FC<FameHallProps> = ({ leaderboard = [] }) => {
  const { t } = useIntl();
  const top3 = leaderboard.slice(0, 3);
  const others = leaderboard.slice(3, 8);

  return (
    <div className='space-y-8'>
      {/* Podium Section */}
      {top3.length > 0 && (
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 items-end pb-4'>
          {/* 2nd Place */}
          {top3[1] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className='order-2 md:order-1'
            >
              <div className='relative group'>
                <div className='absolute -inset-1 bg-gradient-to-b from-slate-400/20 to-transparent rounded-3xl blur opacity-25 group-hover:opacity-50 transition' />
                <Card className='relative bg-slate-900/60 border-white/5 backdrop-blur-xl rounded-3xl overflow-hidden'>
                  <div className='h-24 bg-gradient-to-br from-slate-500/10 to-transparent flex items-center justify-center'>
                    <Medal className='w-12 h-12 text-slate-400 drop-shadow-lg' />
                  </div>
                  <CardContent className='p-6 text-center'>
                    <p className='font-black text-white truncate mb-1'>
                      {top3[1].user?.name ||
                        t('community.unknownUser', 'community')}
                    </p>
                    <p className='text-xs font-black text-slate-500 uppercase tracking-widest'>
                      {top3[1].score?.toLocaleString()} PTS
                    </p>
                    <div className='mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-400/10 border border-slate-400/20'>
                      <span className='text-[10px] font-black text-slate-400'>
                        2ND PLACE
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* 1st Place */}
          {top3[0] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className='order-1 md:order-2'
            >
              <div className='relative group'>
                <div className='absolute -inset-1 bg-gradient-to-b from-yellow-500/30 to-transparent rounded-3xl blur opacity-40 group-hover:opacity-60 transition animate-pulse' />
                <Card className='relative bg-slate-900/80 border-yellow-500/20 backdrop-blur-2xl rounded-3xl overflow-hidden transform md:scale-110 lg:scale-115 shadow-2xl shadow-yellow-500/10'>
                  <div className='h-32 bg-gradient-to-br from-yellow-500/20 to-transparent flex items-center justify-center relative'>
                    <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(250,204,21,0.15),transparent)] animate-pulse' />
                    <Crown className='w-16 h-16 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] relative z-10' />
                  </div>
                  <CardContent className='p-6 text-center'>
                    <p className='font-black text-lg text-white truncate mb-1'>
                      {top3[0].user?.name ||
                        t('community.unknownUser', 'community')}
                    </p>
                    <p className='text-sm font-black text-yellow-500 uppercase tracking-widest leading-none'>
                      {top3[0].score?.toLocaleString()} PTS
                    </p>
                    <div className='mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/20 border border-yellow-500/30 shadow-lg shadow-yellow-500/10'>
                      <Sparkles className='w-3 h-3 text-yellow-400' />
                      <span className='text-xs font-black text-yellow-400'>
                        LEADER
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* 3rd Place */}
          {top3[2] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className='order-3'
            >
              <div className='relative group'>
                <div className='absolute -inset-1 bg-gradient-to-b from-orange-400/20 to-transparent rounded-3xl blur opacity-25 group-hover:opacity-50 transition' />
                <Card className='relative bg-slate-900/60 border-white/5 backdrop-blur-xl rounded-3xl overflow-hidden'>
                  <div className='h-24 bg-gradient-to-br from-orange-500/10 to-transparent flex items-center justify-center'>
                    <Award className='w-12 h-12 text-orange-400 drop-shadow-lg' />
                  </div>
                  <CardContent className='p-6 text-center'>
                    <p className='font-black text-white truncate mb-1'>
                      {top3[2].user?.name ||
                        t('community.unknownUser', 'community')}
                    </p>
                    <p className='text-xs font-black text-slate-500 uppercase tracking-widest'>
                      {top3[2].score?.toLocaleString()} PTS
                    </p>
                    <div className='mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-400/10 border border-orange-400/20'>
                      <span className='text-[10px] font-black text-orange-400'>
                        3RD PLACE
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Others List */}
      {others.length > 0 && (
        <Card className='bg-slate-900/40 border-white/5 backdrop-blur-md rounded-3xl overflow-hidden'>
          <div className='p-2 sm:p-4 space-y-1'>
            {others.map((result, i) => (
              <motion.div
                key={result.id || `leaderboard-others-${i}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className='flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all text-sm group'
              >
                <div className='w-8 font-black text-slate-600 group-hover:text-white transition-colors'>
                  #{i + 4}
                </div>
                <div className='flex-1 flex items-center gap-3 min-w-0'>
                  <div className='w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0'>
                    <Users className='w-4 h-4 text-indigo-400' />
                  </div>
                  <span className='font-black text-white truncate'>
                    {result.user?.name ||
                      t('community.unknownUser', 'community')}
                  </span>
                </div>
                <div className='text-right'>
                  <p className='font-black text-white tabular-nums'>
                    {result.score?.toLocaleString()}
                  </p>
                  <p className='text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none'>
                    PTS
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {leaderboard.length === 0 && (
        <div className='py-20 text-center space-y-6 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-md'>
          <div className='w-20 h-20 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center mx-auto shadow-2xl'>
            <Trophy className='w-10 h-10 text-slate-700' />
          </div>
          <p className='text-lg font-black text-slate-500 uppercase tracking-widest'>
            {t('community.noRanking', 'community')}
          </p>
        </div>
      )}
    </div>
  );
};

export default FameHall;
