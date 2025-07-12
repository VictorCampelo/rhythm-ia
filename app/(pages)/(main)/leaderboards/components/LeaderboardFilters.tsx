import { Music } from "@/lib/types/collections";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <Select value={selectedSong} onValueChange={onSongChange}>
        <SelectTrigger className="w-full sm:w-[280px]">
          <SelectValue placeholder="Select a song" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="global">Overall Leaderboard</SelectItem>
          {songs.map((song) => (
            <SelectItem key={song.songId} value={song.songId}>
              {song.title} - {song.artist}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={period} onValueChange={onPeriodChange}>
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Time period" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all_time">All Time</SelectItem>
          <SelectItem value="daily">Today</SelectItem>
          <SelectItem value="weekly">This Week</SelectItem>
          <SelectItem value="monthly">This Month</SelectItem>
          <SelectItem value="yearly">This Year</SelectItem>
        </SelectContent>
      </Select>

      <Select value={platform} onValueChange={onPlatformChange}>
        <SelectTrigger className="w-full sm:w-[150px]">
          <SelectValue placeholder="Platform" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Platforms</SelectItem>
          <SelectItem value="web">Web</SelectItem>
          <SelectItem value="mobile">Mobile</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
