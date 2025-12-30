import clientPromise from '@/lib/database/mongodb';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get total users count
    const totalUsers = await db.collection('users').countDocuments();

    // Get total songs count
    const totalSongs = await db.collection('musics').countDocuments();

    // Get total game results count
    const totalResults = await db.collection('gameResults').countDocuments();

    // Get total achievements count
    const totalAchievements = await db
      .collection('achievements')
      .countDocuments();

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentResults = await db.collection('gameResults').countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    const recentUsers = await db.collection('users').countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Get top genres
    const topGenres = await db
      .collection('musics')
      .aggregate([
        { $group: { _id: '$genre', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ])
      .toArray();

    // Get community stats
    const communityStats = {
      totalUsers,
      totalSongs,
      totalResults,
      totalAchievements,
      recentActivity: {
        results: recentResults,
        newUsers: recentUsers,
      },
      topGenres: topGenres.map(genre => ({
        name: genre._id,
        count: genre.count,
      })),
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json(createSuccessResponse(communityStats));
  } catch (error) {
    handleServiceError(error, 'GET /api/community-stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch community stats'),
      { status: 500 }
    );
  }
}
