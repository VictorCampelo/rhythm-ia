"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { GameResult, User, UserStats } from "@/lib/types/collections";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface UserProfileClientProps {
  userId: string;
}

export function UserProfileClient({ userId }: UserProfileClientProps) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [bestScores, setBestScores] = useState<GameResult[]>([]);
  const [gameHistory, setGameHistory] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, statsRes, bestScoresRes, historyRes] = await Promise.all([
          fetch(`/api/users/${userId}/info`),
          fetch(`/api/users/${userId}/stats`),
          fetch(`/api/users/${userId}/best-scores`),
          fetch(`/api/users/${userId}/history`),
        ]);

        if (userRes.ok) setUser(await userRes.json());
        if (statsRes.ok) setStats(await statsRes.json());
        if (bestScoresRes.ok) setBestScores((await bestScoresRes.json()).results);
        if (historyRes.ok) setGameHistory((await historyRes.json()).results);

      } catch (error) {
        console.error("Failed to fetch user profile data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <Skeleton className="h-32 w-32 rounded-full mx-auto" />
        <Skeleton className="h-8 w-48 mx-auto mt-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="mt-8">
          <Skeleton className="h-8 w-32 mb-4" />
          <Skeleton className="h-48 w-full" />
        </div>
        <div className="mt-8">
          <Skeleton className="h-8 w-32 mb-4" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <div className="text-center p-8">User not found.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col items-center">
        <Avatar className="w-32 h-32 text-6xl">
          <AvatarImage src={user.image ?? undefined} />
          <AvatarFallback>{user.name?.[0]}</AvatarFallback>
        </Avatar>
        <h1 className="text-4xl font-bold mt-4">{user.name}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Total Score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalScore.toLocaleString() ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Games Played</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalGamesPlayed ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Avg. Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.avgAccuracy.toFixed(2) ?? 0}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Time Played</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{Math.floor((stats?.totalPlayTimeInSeconds ?? 0) / 3600)}h</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Best Performances</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Song</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Accuracy</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bestScores.map((result) => (
              <TableRow key={result.id}>
                <TableCell>
                  <Link href={`/songs/${result.songId}`} className="hover:underline">
                    {result.songName}
                  </Link>
                </TableCell>
                <TableCell>{result.score.toLocaleString()}</TableCell>
                <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                <TableCell>{formatDistanceToNow(new Date(result.playedAt))} ago</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Recent Games</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Song</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Accuracy</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gameHistory.map((result) => (
              <TableRow key={result.id}>
                <TableCell>
                  <Link href={`/songs/${result.songId}`} className="hover:underline">
                    {result.songName}
                  </Link>
                </TableCell>
                <TableCell>{result.score.toLocaleString()}</TableCell>
                <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                <TableCell>{formatDistanceToNow(new Date(result.playedAt))} ago</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
