import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { uploadBufferToR2, uploadToR2 } from '@/lib/utils/r2-upload';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_AUDIO_SIZE = 50 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
]);

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in to save music'),
        { status: 401 }
      );
    }

    const premiumFeatures = await getUserPremiumFeatures(session.user.email);
    console.log('Premium features:', premiumFeatures);
    if (!premiumFeatures.includes('studio_access')) {
      return NextResponse.json(
        createErrorResponse(
          'PREMIUM_REQUIRED',
          'Studio access required to save music. Subscribe to Premium or purchase Studio Access.'
        ),
        { status: 403 }
      );
    }

    const { db } = await connectToDatabase();

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const artist = formData.get('artist') as string;
    const genre = formData.get('genre') as string;
    const isPublic = formData.get('isPublic') === 'true';
    const tags = formData.get('tags') as string;
    const studioDataStr = formData.get('studioData') as string;
    const backgroundImage = formData.get('backgroundImage') as File | null;
    const audioFile = formData.get('audioFile') as File | null;
    const isUpdate = formData.get('isUpdate') === 'true';
    const existingSongId = formData.get('songId') as string | null;

    if (!title || !artist || !genre || !studioDataStr) {
      return NextResponse.json(
        createErrorResponse(
          'MISSING_FIELDS',
          'Missing required fields: title, artist, genre, studioData'
        ),
        { status: 400 }
      );
    }

    if (!isUpdate && !audioFile) {
      return NextResponse.json(
        createErrorResponse(
          'MISSING_FIELDS',
          'Audio file is required for new music'
        ),
        { status: 400 }
      );
    }

    let studioData;
    try {
      studioData = JSON.parse(studioDataStr);
    } catch {
      return NextResponse.json(
        createErrorResponse('INVALID_DATA', 'Invalid studio data format'),
        { status: 400 }
      );
    }

    if (audioFile) {
      if (audioFile.size > MAX_AUDIO_SIZE) {
        return NextResponse.json(
          createErrorResponse(
            'AUDIO_TOO_LARGE',
            'Audio file must be less than 50MB'
          ),
          { status: 400 }
        );
      }

      if (!ALLOWED_AUDIO_TYPES.has(audioFile.type)) {
        return NextResponse.json(
          createErrorResponse(
            'INVALID_AUDIO_TYPE',
            'Audio file must be MP3, WAV, or OGG'
          ),
          { status: 400 }
        );
      }
    }

    if (backgroundImage && backgroundImage.size > 0) {
      if (backgroundImage.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          createErrorResponse(
            'IMAGE_TOO_LARGE',
            'Background image must be less than 10MB'
          ),
          { status: 400 }
        );
      }

      if (!ALLOWED_IMAGE_TYPES.has(backgroundImage.type)) {
        return NextResponse.json(
          createErrorResponse(
            'INVALID_IMAGE_TYPE',
            'Background image must be JPEG, PNG, or WebP'
          ),
          { status: 400 }
        );
      }
    }

    const songId =
      isUpdate && existingSongId
        ? existingSongId
        : `music_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

    let musicUrl = '';
    if (audioFile) {
      const audioExt = audioFile.name.split('.').pop() || 'mp3';
      const audioPath = `musics/${songId}.${audioExt}`;
      musicUrl = await uploadToR2(audioFile, audioPath);
    } else if (isUpdate) {
      const existingMusic = await db
        .collection('user-musics')
        .findOne({ songId });
      musicUrl = existingMusic?.musicUrl || '';
    }

    const difficulties = ['easy', 'medium', 'hard'];
    const jsonUrls: Record<string, string> = {};

    for (const diff of difficulties) {
      const difficultyResult = studioData.generationResults?.[diff];
      const points = difficultyResult?.points || [];

      const jsonData = {
        mobile: points,
        desktop: points,
        metadata: {
          title,
          artist,
          genre,
          difficulty: diff,
          bpm: studioData.generationSettings?.bpm || 120,
          duration: studioData.generationSettings?.duration || 0,
          createdAt: new Date().toISOString(),
        },
      };

      const jsonBuffer = Buffer.from(JSON.stringify(jsonData, null, 2));
      const jsonPath = `musics/${songId}-${diff}.json`;
      jsonUrls[diff] = await uploadBufferToR2(
        jsonBuffer,
        jsonPath,
        'application/json'
      );
    }

    const jsonUrl = `https://data.rhyffy.com/musics/${songId}.json`;

    let imageUrl = '/placeholder-logo.png';
    if (backgroundImage && backgroundImage.size > 0) {
      const imageExt = backgroundImage.name.split('.').pop() || 'png';
      const imagePath = `musics/${songId}.${imageExt}`;
      imageUrl = await uploadToR2(backgroundImage, imagePath);
    } else if (isUpdate) {
      const existingMusic = await db
        .collection('user-musics')
        .findOne({ songId });
      imageUrl = existingMusic?.imageUrl || '/placeholder-logo.png';
    }

    const musicData = {
      songId,
      title,
      artist,
      genre,
      bpm: studioData.generationSettings?.bpm || 120,
      duration: studioData.generationSettings?.duration || 0,
      musicUrl,
      imageUrl,
      coverArt: imageUrl,
      jsonUrl,
      tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : [],
      notes: {
        easy: [],
        medium: [],
        hard: [],
      },
      playCount: 0,
      averageScore: 0,
      isPublic,
      isExclusive: false,
      isPremium: false,
      isProcessed: true,
      isStudioCreated: true,
      creatorEmail: session.user.email,
      status: 'active',
      releaseDate: new Date(),
      updatedAt: new Date(),
      userId: session.user.id,
    };

    if (isUpdate) {
      await db
        .collection('user-musics')
        .updateOne({ songId }, { $set: musicData });
    } else {
      await db.collection('user-musics').insertOne({
        ...musicData,
        createdAt: new Date(),
      });

      await db.collection('users').updateOne(
        { email: session.user.email },
        {
          $inc: { createdMusicCount: 1 },
          $set: { lastMusicCreatedAt: new Date() },
        }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        success: true,
        musicId: songId,
        message: 'Music saved successfully',
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/studio/save');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to save music'),
      { status: 500 }
    );
  }
}
