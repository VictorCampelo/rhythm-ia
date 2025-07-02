'use client'

import { GameHistory } from '@/components/auth/GameHistory'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSession } from 'next-auth/react'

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

  if (!session?.user) {
    return <p className="text-muted-foreground">Please sign in to view your statistics</p>
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="text-center p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-lg">
        <div className="text-2xl font-bold text-purple-400">0</div>
        <div className="text-sm text-muted-foreground">Games Played</div>
      </div>
      <div className="text-center p-4 bg-gradient-to-br from-pink-500/10 to-orange-500/10 rounded-lg">
        <div className="text-2xl font-bold text-pink-400">0</div>
        <div className="text-sm text-muted-foreground">Best Score</div>
      </div>
      <div className="text-center p-4 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-lg">
        <div className="text-2xl font-bold text-orange-400">0%</div>
        <div className="text-sm text-muted-foreground">Avg Accuracy</div>
      </div>
      <div className="text-center p-4 bg-gradient-to-br from-yellow-500/10 to-green-500/10 rounded-lg">
        <div className="text-2xl font-bold text-yellow-400">0</div>
        <div className="text-sm text-muted-foreground">Max Combo</div>
      </div>
    </div>
  )
}
