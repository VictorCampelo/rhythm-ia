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

    // Total counts
    const totalUsers = await db.collection('users').countDocuments();
    const totalSongs = await db.collection('musics').countDocuments();
    const totalResults = await db.collection('gameResults').countDocuments();
    const totalAchievements = await db
      .collection('achievements')
      .countDocuments();

    // Start of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Get today's games
    const todayResultsCount = await db
      .collection('gameResults')
      .countDocuments({
        playedAt: { $gte: startOfToday.toISOString() },
      });

    // Get today's S-Ranks
    const todaySRanks = await db.collection('gameResults').countDocuments({
      playedAt: { $gte: startOfToday.toISOString() },
      rank: 'S',
    });

    // Calculate average accuracy (last 1000 games for performance)
    const recentAccuracyAgg = await db
      .collection('gameResults')
      .aggregate([
        { $sort: { playedAt: -1 } },
        { $limit: 1000 },
        { $group: { _id: null, avgAcc: { $avg: '$accuracy' } } },
      ])
      .toArray();

    const avgAccuracy = recentAccuracyAgg[0]?.avgAcc || 0;

    // Get active users (results in last 1 hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const activeUsersCount = await db
      .collection('gameResults')
      .distinct('userId', {
        playedAt: { $gte: oneHourAgo.toISOString() },
      })
      .then(users => users.length);

    // Get community stats
    const communityStats = {
      totalUsers,
      totalSongs,
      totalResults,
      totalAchievements,
      todayStats: {
        games: todayResultsCount,
        sRanks: todaySRanks,
        avgAccuracy: Math.round(avgAccuracy * 10) / 10,
        activeNow: activeUsersCount,
      },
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
