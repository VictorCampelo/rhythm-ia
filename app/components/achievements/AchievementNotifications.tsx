'use client';

import { useState, useEffect } from 'react';
import { Achievement } from '@/lib/types/collections';
import { AchievementNotification } from './AchievementNotification';

interface AchievementNotificationsProps {
  unlockedAchievements: string[];
  allAchievements: Achievement[];
}

export function AchievementNotifications({
  unlockedAchievements,
  allAchievements,
}: AchievementNotificationsProps) {
  const [notifications, setNotifications] = useState<Achievement[]>([]);

  useEffect(() => {
    if (unlockedAchievements.length > 0) {
      const achievements = allAchievements.filter(achievement =>
        unlockedAchievements.includes(achievement.id)
      );
      setNotifications(achievements);
    }
  }, [unlockedAchievements, allAchievements]);

  const removeNotification = (achievementId: string) => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== achievementId)
    );
  };

  return (
    <>
      {notifications.map((achievement, index) => (
        <div
          key={achievement.id}
          style={{
            top: `${4 + index * 5}rem`,
            zIndex: 50 + index,
          }}
          className='fixed right-4'
        >
          <AchievementNotification
            achievement={achievement}
            onClose={() => removeNotification(achievement.id)}
          />
        </div>
      ))}
    </>
  );
}
