import { authOptions } from '@/lib/auth';
import {
  getMusicsCollection,
  getUserMusicsCollection,
  getUsersCollection,
} from '@/lib/database/collections';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const isAdmin = await checkAdminPermission(session.user.email);

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const [usersCollection, musicsCollection, userMusicsCollection] =
      await Promise.all([
        getUsersCollection(),
        getMusicsCollection(),
        getUserMusicsCollection(),
      ]);

    const [totalUsers, totalMusic, userMusicCount] = await Promise.all([
      usersCollection.countDocuments({}),
      musicsCollection.countDocuments({}),
      userMusicsCollection.countDocuments({}),
    ]);

    // Count active conversions (user music that is being processed or converted)
    const activeConversions = await userMusicsCollection.countDocuments({
      status: { $in: ['processing', 'converting'] },
    });

    // Count pending moderation (user music that is published but not yet reviewed)
    const pendingModeration = await userMusicsCollection.countDocuments({
      status: 'published',
      isPublic: true,
      convertedToSystem: { $ne: true },
    });

    const stats = {
      totalUsers,
      totalMusic,
      activeConversions,
      pendingModeration,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
