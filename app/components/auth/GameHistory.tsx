'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible'
import { GameResult } from '../../lib/types/auth'
import { Monitor, Smartphone, Tablet, ChevronDown, Clock, Target, Zap } from 'lucide-react'

export function GameHistory() {
  const { data: session } = useSession()
  const [history, setHistory] = useState<GameResult[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedGame, setExpandedGame] = useState<string | null>(null)

  useEffect(() => {
    if (session?.user?.email) {
      fetchGameHistory()
    }
  }, [session])

  const fetchGameHistory = async () => {
    try {
      const response = await fetch('/api/game-results?type=history&limit=10')
      if (response.ok) {
        const data = await response.json()
        setHistory(data)
      }
    } catch (error) {
      console.error('Error fetching game history:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPlatformIcon = (platform?: string, deviceType?: string) => {
    if (!platform) return <Monitor className="w-4 h-4" />;
    if (platform === 'mobile' || deviceType?.includes('iPhone') || deviceType?.includes('Android Phone')) {
      return <Smartphone className="w-4 h-4" />
    } else if (deviceType?.includes('iPad') || deviceType?.includes('Tablet')) {
      return <Tablet className="w-4 h-4" />
    } else {
      return <Monitor className="w-4 h-4" />
    }
  }

  const formatDeviceInfo = (game: GameResult) => {
    if (!game.deviceInfo) return null

    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
        {getPlatformIcon(game.deviceInfo.platform, game.deviceInfo.deviceType)}
        <span className="capitalize">{game.deviceInfo.platform}</span>
        {game.deviceInfo.deviceType && (
          <>
            <span>•</span>
            <span>{game.deviceInfo.deviceType}</span>
          </>
        )}
        {game.deviceInfo.viewportSize && (
          <>
            <span>•</span>
            <span>{game.deviceInfo.viewportSize}</span>
          </>
        )}
      </div>
    )
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const DetailedGameInfo = ({ game }: { game: GameResult }) => (
    <div className="mt-3 p-3 bg-muted/50 rounded-lg space-y-2 text-xs">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-3 h-3" />
            <span className="font-medium">Performance</span>
          </div>
          <div className="pl-5 space-y-1 text-muted-foreground">
            <div>Perfect: {game.perfectHits}</div>
            <div>Good: {game.goodHits}</div>
            <div>Missed: {game.missedHits}</div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span className="font-medium">Session Info</span>
          </div>
          <div className="pl-5 space-y-1 text-muted-foreground">
            <div>Duration: {formatDuration(game.duration)}</div>
            <div>Max Combo: {game.maxCombo}</div>
          </div>
        </div>
      </div>

      {game.deviceInfo && (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Monitor className="w-3 h-3" />
            <span className="font-medium">Device Details</span>
          </div>
          <div className="pl-5 space-y-1 text-muted-foreground">
            <div>Platform: {game.deviceInfo.platform}</div>
            <div>Device: {game.deviceInfo.deviceType}</div>
            <div>Screen: {game.deviceInfo.screenResolution}</div>
            <div>Viewport: {game.deviceInfo.viewportSize}</div>
            {game.deviceInfo.userAgent && (
              <div className="break-all">
                Browser: {game.deviceInfo.userAgent.split(' ')[0]}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )

  if (!session) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Game History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Sign in to view your game history</p>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Game History</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Games</CardTitle>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-muted-foreground">No games played yet</p>
        ) : (
          <div className="space-y-4">
            {history.map((game) => (
              <Collapsible
                key={game.id}
                open={expandedGame === game.id}
                onOpenChange={(open) => setExpandedGame(open ? game.id : null)}
              >
                <div className="border rounded-lg">
                  <CollapsibleTrigger className="w-full p-3 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 text-left">
                        <h4 className="font-medium">{game.songName}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(game.playedAt).toLocaleDateString()} às {new Date(game.playedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        {formatDeviceInfo(game)}
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <p className="font-bold">{game.score.toLocaleString()}</p>
                        <div className="flex gap-1">
                          <Badge variant="secondary">{game.accuracy.toFixed(1)}%</Badge>
                          <Badge variant="outline" className="text-xs">
                            {game.difficulty}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Combo: {game.maxCombo}
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${expandedGame === game.id ? 'rotate-180' : ''}`} />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <DetailedGameInfo game={game} />
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
