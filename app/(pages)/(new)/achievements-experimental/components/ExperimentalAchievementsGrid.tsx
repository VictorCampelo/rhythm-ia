'use client';

import { Achievement, UserAchievement } from '@/lib/types/collections';
import { ExperimentalAchievementCard } from './ExperimentalAchievementCard';

interface ExperimentalAchievementsGridProps {
  achievements: Achievement[];
  unlockedIds: Set<string>;
  userAchievements: UserAchievement[];
  loading: boolean;
  isAuthenticated: boolean;
  emptyMessage: string;
  signInMessage: string;
}

export function ExperimentalAchievementsGrid({
  achievements,
  unlockedIds,
  userAchievements,
  loading,
  isAuthenticated,
  emptyMessage,
  signInMessage,
}: ExperimentalAchievementsGridProps) {
  if (!isAuthenticated) {
    return (
      <div className='rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300'>
        {signInMessage}
      </div>
    );
  }

  const items = loading ? Array(6).fill(null) : achievements;

  return (
    <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'>
      {items.map((achievement, index) => {
        if (!achievement) {
          return (
            <div
              key={`placeholder-${index}`}
              className='h-32 rounded-2xl border border-white/10 bg-white/5 animate-pulse'
            />
          );
        }

        const unlockedAtIso = userAchievements
          .find(ua => ua.achievementId === achievement.id)
          ?.unlockedAt?.toISOString();

        return (
          <ExperimentalAchievementCard
            key={achievement.id}
            achievement={achievement}
            unlocked={unlockedIds.has(achievement.id)}
            unlockedAt={unlockedAtIso}
          />
        );
      })}

      {!loading && achievements.length === 0 && (
        <p className='col-span-full text-center text-xs text-slate-400'>
          {emptyMessage}
        </p>
      )}
    </div>
  );
}
