'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Achievement } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AchievementNotificationProps {
  achievement: Achievement;
  onClose: () => void;
}

const rarityColors = {
  common: 'bg-gray-500 text-white',
  rare: 'bg-blue-500 text-white',
  epic: 'bg-purple-500 text-white',
  legendary: 'bg-yellow-500 text-black',
};

const rarityIcons = {
  common: '⭐',
  rare: '🌟',
  epic: '💎',
  legendary: '👑',
};

export function AchievementNotification({
  achievement,
  onClose,
}: AchievementNotificationProps) {
  const { t } = useIntl();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <Card className='w-80 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/20'>
        <CardContent className='p-4'>
          <div className='flex items-start justify-between'>
            <div className='flex items-center gap-3'>
              <div className='text-3xl'>{achievement.icon}</div>
              <div className='flex-1'>
                <div className='flex items-center gap-2 mb-1'>
                  <Trophy className='w-4 h-4 text-yellow-500' />
                  <span className='font-bold text-sm text-yellow-500 uppercase tracking-wider'>
                    {t('profile.messages.achievementUnlocked', 'profile')}
                  </span>
                </div>
                <h3 className='font-semibold text-sm mb-1'>
                  {achievement.name}
                </h3>
                <p className='text-xs text-muted-foreground mb-2'>
                  {achievement.description}
                </p>
                <div className='flex items-center gap-2'>
                  <Badge className={rarityColors[achievement.rarity]}>
                    {rarityIcons[achievement.rarity]} {achievement.rarity}
                  </Badge>
                  <span className='text-xs text-yellow-500 font-medium'>
                    +{achievement.pointsReward} pts
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setIsVisible(false);
                setTimeout(onClose, 300);
              }}
              className='text-muted-foreground hover:text-foreground transition-colors'
            >
              <X className='w-4 h-4' />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
