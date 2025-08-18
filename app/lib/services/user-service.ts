import { getUsersCollection } from '../database/collections'
import clientPromise from '../database/mongodb'
import { UserStats } from '@/lib/types/collections'

export const UserService = {
  async getUserById(userId: string) {
    const users = await getUsersCollection()
    const user = await users.findOne({ id: userId })
    if (user) {
      return {
        id: user.id,
        name: user.name,
        image: user.image,
      }
    }
    return null
  },
}

export async function getUserStats(userEmail: string): Promise<UserStats | null> {
  try {
    const client = await clientPromise
    const db = client.db()
    
    const stats = await db.collection('userStats').findOne({ userEmail }) as UserStats | null
    
    return stats
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return null
  }
}

export async function updateUserStats(userEmail: string, updates: Partial<UserStats>) {
  try {
    const client = await clientPromise
    const db = client.db()
    
    await db.collection('userStats').updateOne(
      { userEmail },
      { 
        $set: { 
          ...updates,
          updatedAt: new Date() 
        }
      },
      { upsert: true }
    )
  } catch (error) {
    console.error('Error updating user stats:', error)
    throw error
  }
}

export async function getUserPremiumFeatures(userEmail: string): Promise<string[]> {
  try {
    const client = await clientPromise
    const db = client.db()
    
    const user = await db.collection('users').findOne({ email: userEmail })
    
    return user?.premiumFeatures || []
  } catch (error) {
    console.error('Error fetching user premium features:', error)
    return []
  }
}

export async function addUserPoints(userEmail: string, points: number, reason?: string) {
  try {
    const client = await clientPromise
    const db = client.db()
    const stats = await getUserStats(userEmail)
    
    const newTotal = (stats?.totalScore || 0) + points
    
    await updateUserStats(userEmail, {
      totalScore: newTotal
    })
    
    // Log points transaction
    await db.collection('point_transactions').insertOne({
      userEmail,
      points,
      reason: reason || 'Game completion',
      timestamp: new Date(),
      type: 'earned'
    })
  } catch (error) {
    console.error('Error adding user points:', error)
    throw error
  }
}
