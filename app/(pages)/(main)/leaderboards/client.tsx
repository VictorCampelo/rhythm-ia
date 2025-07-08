"use client";

import { useState, useEffect, useMemo } from "react";
import { GameResultWithUser, Music } from "@/lib/types/auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown, Medal, Award } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function LeaderboardClient() {
  const [songs, setSongs] = useState<Music[]>([]);
  const [selectedSong, setSelectedSong] = useState("global");
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<string>("all_time");
  const [platform, setPlatform] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchMusic = async () => {
      try {
        const response = await fetch("/api/musics");
        const data = await response.json();
        setSongs(data);
      } catch (error) {
        console.error("Failed to fetch music:", error);
      }
    };
    fetchMusic();
  }, []);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const url =
        selectedSong === "global"
          ? `/api/leaderboard?period=${period}&platform=${platform}&page=${page}`
          : `/api/leaderboard/${selectedSong}?period=${period}&platform=${platform}&page=${page}`;

      try {
        const response = await fetch(url);
        const data = await response.json();
        setLeaderboard(data.leaderboard || []);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        console.error("Failed to fetch leaderboard:", error);
        setLeaderboard([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [selectedSong, period, platform, page]);

  const topThree = useMemo(() => leaderboard.slice(0, 3), [leaderboard]);
  const rest = useMemo(() => leaderboard.slice(3), [leaderboard]);

  const getTrophyIcon = (rank: number) => {
    if (rank === 0)
      return <Crown className="w-8 h-8 text-yellow-400 -rotate-12" />;
    if (rank === 1) return <Medal className="w-8 h-8 text-gray-300" />;
    if (rank === 2) return <Award className="w-8 h-8 text-yellow-600" />;
    return <span className="text-2xl font-bold">{rank + 1}</span>;
  };

  const currentSong = useMemo(
    () => songs.find((s) => s.songId === selectedSong),
    [songs, selectedSong]
  );

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold">Leaderboards</h1>
        {currentSong && (
          <div className="text-right">
            <h2 className="text-2xl font-semibold">{currentSong.title}</h2>
            <p className="text-lg text-gray-400">{currentSong.artist}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))
          : topThree.map((player, i) => (
              <div
                key={player.id}
                className={`p-4 rounded-lg shadow-lg text-center ${
                  i === 0
                    ? "bg-yellow-500/20 border-2 border-yellow-400"
                    : i === 1
                    ? "bg-gray-400/20 border-2 border-gray-300"
                    : "bg-yellow-700/20 border-2 border-yellow-600"
                }`}
              >
                <div className="flex justify-center mb-2">
                  {getTrophyIcon(i)}
                </div>
                <Avatar className="w-20 h-20 mx-auto mb-2 border-4 border-white/20">
                  <AvatarImage src={player.user?.image} />
                  <AvatarFallback>{player.user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <Link
                  href={`/profile/${player.userId}`}
                  className="font-bold text-lg hover:underline"
                >
                  {player.user?.name}
                </Link>
                <p className="text-xl font-semibold">{player.score}</p>
              </div>
            ))}
      </div>
      <div className="mt-8">
        <Select
          value={selectedSong}
          onValueChange={(value) => {
            setSelectedSong(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[280px] mb-4">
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

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Accuracy</TableHead>
                  <TableHead>Max Combo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rest.map((player, i) => (
                  <TableRow key={`${player.score}-${i}`}>
                    <TableCell>{i + 4}</TableCell>
                    <TableCell>
                      <Link
                        href={`/profile/${encodeURIComponent(player.userId)}`}
                        className="flex items-center gap-2 hover:underline"
                      >
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={player.user?.image} />
                          <AvatarFallback>
                            {player.user?.name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        {player.user?.name}
                      </Link>
                    </TableCell>
                    <TableCell>{player.score}</TableCell>
                    <TableCell>{player.accuracy.toFixed(2)}%</TableCell>
                    <TableCell>{player.maxCombo}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-md bg-gray-700 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-md bg-gray-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
