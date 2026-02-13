import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { Music } from '@/lib/types/collections';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const { db } = await connectToDatabase();
    const musicCollection = db.collection<Music>('musics');

    // Query for premium/exclusive music
    const premiumSongs = await musicCollection
      .find({
        $or: [
          { accessLevel: 'premium' },
          { accessLevel: 'premium_plus' },
          { isPremium: true },
          { isExclusive: true },
        ],
      })
      .sort({ createdAt: -1 })
      .toArray();

    let userPurchasedSongIds: string[] = [];
    if (session?.user?.email) {
      const userCollection = db.collection('userMusicCollection');
      const userPurchases = await userCollection
        .find({ userId: session.user.email })
        .toArray();
      userPurchasedSongIds = userPurchases.map(p => p.musicId);
    }

    const songsWithPurchaseStatus = premiumSongs.map(song => {
      const songId = song._id?.toString();

      // Determine the best available image URL
      let imageUrl = '/placeholder.jpg';
      if (song.imageUrl) {
        imageUrl = song.imageUrl;
      } else if (song.coverArt) {
        // If coverArt is a relative path, it won't work - use placeholder
        if (song.coverArt.startsWith('http')) {
          imageUrl = song.coverArt;
        }
      }

      return {
        _id: songId,
        songId: song.songId || songId,
        title: song.title,
        artist: song.artist,
        genre: song.genre,
        difficulty: song.difficulty,
        imageUrl,
        musicUrl: song.musicUrl || (song as any).audioUrl || '',
        duration: song.duration,
        bpm: song.bpm,
        price: song.price || 0,
        pointPrice: song.price || 0,
        accessLevel: song.accessLevel,
        isPurchased: userPurchasedSongIds.includes(songId),
      };
    });

    return NextResponse.json(
      createSuccessResponse({
        songs: songsWithPurchaseStatus,
        total: songsWithPurchaseStatus.length,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching premium songs');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch premium songs'),
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { songId } = await request.json();

    if (!songId) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Song ID is required'),
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const musicCollection = db.collection<Music>('musics');
    const usersCollection = db.collection('users');
    const userMusicCollection = db.collection('userMusicCollection');

    const song = await musicCollection.findOne({ _id: songId });

    if (!song) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'Song not found'),
        { status: 404 }
      );
    }

    const songPrice = song.price || song.pointPrice || 0;

    const user = await usersCollection.findOne({
      email: session.user.email,
    });

    if (!user) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'User not found'),
        { status: 404 }
      );
    }

    const existingPurchase = await userMusicCollection.findOne({
      userId: session.user.email,
      musicId: songId,
    });

    if (existingPurchase) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Song already purchased'),
        { status: 400 }
      );
    }

    const userPointsCollection = db.collection('userPoints');
    const userPoints = await userPointsCollection.findOne({
      userId: session.user.email,
    });

    const currentPoints = userPoints?.totalPoints || 0;

    if (currentPoints < songPrice) {
      return NextResponse.json(
        createErrorResponse(
          'INSUFFICIENT_POINTS',
          'Insufficient points to purchase this song'
        ),
        { status: 400 }
      );
    }

    await userPointsCollection.updateOne({ userId: session.user.email }, {
      $inc: { totalPoints: -songPrice },
      $push: {
        pointsHistory: {
          amount: -songPrice,
          reason: `Purchased premium song: ${song.title}`,
          source: 'purchase' as const,
          createdAt: new Date(),
        },
      },
    } as any);

    await userMusicCollection.insertOne({
      userId: session.user.email,
      musicId: songId,
      addedAt: new Date(),
      source: 'purchased',
      createdAt: new Date(),
    });

    return NextResponse.json(
      createSuccessResponse({
        message: 'Song purchased successfully',
        pointsSpent: songPrice,
        remainingPoints: currentPoints - songPrice,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error purchasing premium song');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to purchase song'),
      { status: 500 }
    );
  }
}
