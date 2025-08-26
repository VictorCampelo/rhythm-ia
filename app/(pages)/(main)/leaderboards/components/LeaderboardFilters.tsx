import { Music } from '@/lib/types/collections';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useIntl } from '@/providers/IntlProvider';

interface LeaderboardFiltersProps {
  songs: Music[];
  selectedSong: string;
  period: string;
  platform: string;
  onSongChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
  onPlatformChange: (value: string) => void;
}

export function LeaderboardFilters({
  songs,
  selectedSong,
  period,
  platform,
  onSongChange,
  onPeriodChange,
  onPlatformChange,
}: LeaderboardFiltersProps) {
  const { t } = useIntl();
  return (
    <div className='flex flex-col sm:flex-row gap-4 mb-6'>
      <Select value={selectedSong} onValueChange={onSongChange}>
        <SelectTrigger className='w-full sm:w-[280px]'>
          <SelectValue
            placeholder={t('leaderboards.selectSong', 'leaderboards')}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='global'>
            {t('leaderboards.overallLeaderboard', 'leaderboards')}
          </SelectItem>
          {songs.map(song => (
            <SelectItem key={song.songId + song._id} value={song.songId}>
              {song.title} - {song.artist}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={period} onValueChange={onPeriodChange}>
        <SelectTrigger className='w-full sm:w-[180px]'>
          <SelectValue
            placeholder={t('leaderboards.timePeriod', 'leaderboards')}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='all_time'>
            {t('leaderboards.allTime', 'leaderboards')}
          </SelectItem>
          <SelectItem value='daily'>
            {t('leaderboards.today', 'leaderboards')}
          </SelectItem>
          <SelectItem value='weekly'>
            {t('leaderboards.thisWeek', 'leaderboards')}
          </SelectItem>
          <SelectItem value='monthly'>
            {t('leaderboards.thisMonth', 'leaderboards')}
          </SelectItem>
          <SelectItem value='yearly'>
            {t('leaderboards.thisYear', 'leaderboards')}
          </SelectItem>
        </SelectContent>
      </Select>

      <Select value={platform} onValueChange={onPlatformChange}>
        <SelectTrigger className='w-full sm:w-[150px]'>
          <SelectValue
            placeholder={t('leaderboards.platform', 'leaderboards')}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='all'>
            {t('leaderboards.allPlatforms', 'leaderboards')}
          </SelectItem>
          <SelectItem value='web'>
            {t('leaderboards.web', 'leaderboards')}
          </SelectItem>
          <SelectItem value='mobile'>
            {t('leaderboards.mobile', 'leaderboards')}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
