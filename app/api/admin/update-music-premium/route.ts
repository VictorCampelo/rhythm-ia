import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import clientPromise from '@/lib/database/mongodb';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin (you can implement your own admin check)
    if (session.user.email !== 'toptoolshunter@gmail.com') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { updates } = await request.json();

    if (!Array.isArray(updates)) {
      return NextResponse.json(
        { error: 'Invalid updates format' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const results = [];

    for (const update of updates) {
      const { songId, premiumFields } = update;

      if (!songId || !premiumFields) {
        results.push({
          songId,
          success: false,
          error: 'Missing required fields',
        });
        continue;
      }

      try {
        const result = await db.collection('musics').updateOne(
          { songId },
          {
            $set: {
              ...premiumFields,
              updatedAt: new Date(),
            },
          }
        );

        if (result.matchedCount > 0) {
          results.push({
            songId,
            success: true,
            updated: result.modifiedCount > 0,
            premiumFields,
          });
        } else {
          results.push({ songId, success: false, error: 'Song not found' });
        }
      } catch (error) {
        results.push({
          songId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      message: 'Music premium flags updated',
      results,
    });
  } catch (error) {
    console.error('Error updating music premium flags:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Get all music with premium flags
    const music = await db
      .collection('musics')
      .find({})
      .project({
        songId: 1,
        title: 1,
        artist: 1,
        isPremium: 1,
        premiumLevel: 1,
        accessLevel: 1,
        isExclusive: 1,
      })
      .toArray();

    return NextResponse.json({ music });
  } catch (error) {
    console.error('Error fetching music premium status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
