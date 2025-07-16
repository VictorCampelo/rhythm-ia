'use client'

import { GameHistory } from '@/components/auth/GameHistory'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { UserStats as UserStatsType } from '@/lib/types/collections'
import { AchievementsDisplay } from '@/components/achievements/AchievementsDisplay'
import { PremiumFeaturesDisplay } from '@/components/premium/PremiumFeaturesDisplay'

export default function ProfilePage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileInfo />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <UserStats />
            </CardContent>
          </Card>
        </div>

        <div>
          <GameHistory />
        </div>
      </div>

      <div className="mt-8">
        <Tabs defaultValue="achievements" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="achievements">Conquistas</TabsTrigger>
            <TabsTrigger value="premium">Features Premium</TabsTrigger>
          </TabsList>
          <TabsContent value="achievements" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Suas Conquistas</CardTitle>
              </CardHeader>
              <CardContent>
                <AchievementsDisplay />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="premium" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Features Premium</CardTitle>
              </CardHeader>
              <CardContent>
                <PremiumFeaturesDisplay />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function ProfileInfo() {
  const { data: session } = useSession()

  if (!session?.user) {
    return <p className="text-muted-foreground">Please sign in to view your profile</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
          {session.user.name?.charAt(0) || 'U'}
        </div>
        <div>
          <h3 className="text-lg font-semibold">{session.user.name}</h3>
          <p className="text-muted-foreground">{session.user.email}</p>
        </div>
      </div>
    </div>
  )
}

function UserStats() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<UserStatsType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserStats();
    }
  }, [session]);

  const fetchUserStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user-stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        // Handle case where user has played no games yet and has no stats doc
        setStats(null);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  if (!session?.user) {
    return <p className="text-muted-foreground">Please sign in to view your statistics</p>
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Skeleton loaders */}
        <div className="grid grid-cols-2 gap-4">
          <div className="h-20 bg-muted/50 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-muted/50 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-muted/50 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-muted/50 rounded-lg animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center p-8 bg-muted/50 rounded-lg">
        <p className="text-muted-foreground">Jogue uma partida para ver suas estatísticas!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-lg">
          <div className="text-2xl font-bold text-purple-400">{stats.totalGamesPlayed}</div>
          <div className="text-sm text-muted-foreground">Games Played</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-pink-500/10 to-orange-500/10 rounded-lg">
          <div className="text-2xl font-bold text-pink-400">{stats.bestScore.toLocaleString()}</div>
          <div className="text-sm text-muted-foreground">Best Score</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-lg">
          <div className="text-2xl font-bold text-orange-400">{stats.avgAccuracy.toFixed(1)}%</div>
          <div className="text-sm text-muted-foreground">Avg Accuracy</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-yellow-500/10 to-green-500/10 rounded-lg">
          <div className="text-2xl font-bold text-yellow-400">{stats.maxCombo}</div>
          <div className="text-sm text-muted-foreground">Max Combo</div>
        </div>
      </div>

      {stats.totalGamesPlayed > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg">
            <div className="text-lg font-bold text-blue-400">{stats.webGames}</div>
            <div className="text-xs text-muted-foreground">Web Games</div>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-lg">
            <div className="text-lg font-bold text-green-400">{stats.mobileGames}</div>
            <div className="text-xs text-muted-foreground">Mobile Games</div>
          </div>
        </div>
      )}

      {stats.favoriteDevice && (
        <div className="text-center p-3 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-lg">
          <div className="text-sm font-medium text-indigo-400">Favorite Device</div>
          <div className="text-xs text-muted-foreground">{stats.favoriteDevice}</div>
        </div>
      )}
    </div>
  )
}
