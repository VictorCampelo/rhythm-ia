import { useSession } from 'next-auth/react'
import { useState, useEffect, useCallback } from 'react'

interface UseUserPointsReturn {
  points: number | null
  loading: boolean
  isAuthenticated: boolean
  refreshPoints: () => Promise<void>
}

export function useUserPoints(): UseUserPointsReturn {
  const { data: session } = useSession()
  const [points, setPoints] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchUserPoints = useCallback(async () => {
    if (!session?.user) {
      setPoints(null)
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/user-achievements')
      if (response.ok) {
        const data = await response.json()
        setPoints(data.points?.totalPoints || 0)
      }
    } catch (error) {
      console.error('Error fetching user points:', error)
      setPoints(0)
    } finally {
      setLoading(false)
    }
  }, [session?.user])

  const refreshPoints = useCallback(async () => {
    await fetchUserPoints()
  }, [fetchUserPoints])

  useEffect(() => {
    fetchUserPoints()
  }, [fetchUserPoints])

  return {
    points,
    loading,
    isAuthenticated: !!session?.user,
    refreshPoints
  }
}
