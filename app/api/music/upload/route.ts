import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
const ALLOWED_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/m4a',
  'audio/webm',
];

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has upload capability
    const premiumFeatures = await getUserPremiumFeatures(session.user.email);
    if (!premiumFeatures.includes('music_upload')) {
      return NextResponse.json(
        {
          error:
            'Music upload access required. Purchase upload access in the store.',
        },
        { status: 403 }
      );
    }

    const { db } = await connectToDatabase();

    // Check user's upload limit
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const uploadCount = await db.collection('userMusicUploads').countDocuments({
      userEmail: session.user.email,
      uploadedAt: {
        $gte: new Date(currentMonth + '-01'),
        $lt: new Date(
          new Date(currentMonth + '-01').getTime() + 32 * 24 * 60 * 60 * 1000
        ),
      },
    });

    const uploadLimit = 10; // Default limit
    if (uploadCount >= uploadLimit) {
      return NextResponse.json(
        createErrorResponse(
          'UPLOAD_LIMIT_REACHED',
          `Upload limit reached. You can upload ${uploadLimit} songs per month.`
        ),
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get('audioFile') as File;
    const title = formData.get('title') as string;
    const artist = formData.get('artist') as string;
    const genre = formData.get('genre') as string;
    const tags = formData.get('tags') as string;
    const isPublic = formData.get('isPublic') === 'true';

    // Validate required fields
    if (!audioFile || !title || !artist || !genre) {
      return NextResponse.json(
        createErrorResponse(
          'MISSING_REQUIRED_FIELDS',
          'Missing required fields: audioFile, title, artist, genre'
        ),
        { status: 400 }
      );
    }

    // Validate file size
    if (audioFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        createErrorResponse(
          'FILE_TOO_LARGE',
          `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`
        ),
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(audioFile.type)) {
      return NextResponse.json(
        createErrorResponse(
          'INVALID_FILE_TYPE',
          `Invalid file type. Allowed types: ${ALLOWED_TYPES.join(', ')}`
        ),
        { status: 400 }
      );
    }

    // Generate unique ID for the upload
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // In a real implementation, you would:
    // 1. Upload the file to a cloud storage service (like R2/S3)
    // 2. Process the audio file (extract metadata, analyze for rhythm)
    // 3. Generate preview clips
    // 4. Create thumbnails/waveforms

    // For now, we'll simulate this by storing metadata
    const uploadData = {
      uploadId,
      title,
      artist,
      genre,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      isPublic,
      userEmail: session.user.email,
      uploadedAt: new Date(),
      fileSize: audioFile.size,
      fileName: audioFile.name,
      mimeType: audioFile.type,
      status: 'processing',
      // These would be filled after processing
      duration: null,
      bpm: null,
      audioUrl: null,
      previewUrl: null,
      waveformData: null,
      isProcessed: false,
      processedAt: null,
      // Music game specific data
      notesData: {
        easy: [],
        medium: [],
        hard: [],
      },
      difficulty: null,
      isPlayable: false,
    };

    // Store upload record
    await db.collection('userMusicUploads').insertOne(uploadData);

    // Update user upload count
    await db.collection('users').updateOne(
      { email: session.user.email },
      {
        $inc: { uploadCount: 1 },
        $set: { lastUploadAt: new Date() },
      },
      { upsert: true }
    );

    // In a real implementation, trigger background processing job here

    return NextResponse.json(
      createSuccessResponse({
        success: true,
        uploadId,
        message: 'Music uploaded successfully. Processing will begin shortly.',
        status: 'processing',
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/music/upload');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to upload music'),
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

    const { db } = await connectToDatabase();

    // Get user's uploads
    const uploads = await db
      .collection('userMusicUploads')
      .find({ userEmail: session.user.email })
      .sort({ uploadedAt: -1 })
      .limit(50)
      .toArray();

    // Get current month upload count for limit display
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthUploads = await db
      .collection('userMusicUploads')
      .countDocuments({
        userEmail: session.user.email,
        uploadedAt: {
          $gte: new Date(currentMonth + '-01'),
          $lt: new Date(
            new Date(currentMonth + '-01').getTime() + 32 * 24 * 60 * 60 * 1000
          ),
        },
      });

    return NextResponse.json({
      uploads: uploads.map(upload => ({
        uploadId: upload.uploadId,
        title: upload.title,
        artist: upload.artist,
        genre: upload.genre,
        tags: upload.tags,
        isPublic: upload.isPublic,
        uploadedAt: upload.uploadedAt,
        status: upload.status,
        duration: upload.duration,
        bpm: upload.bpm,
        isProcessed: upload.isProcessed,
        isPlayable: upload.isPlayable,
        fileSize: upload.fileSize,
        fileName: upload.fileName,
      })),
      limits: {
        currentMonthUploads,
        maxUploads: 10,
        remaining: Math.max(0, 10 - currentMonthUploads),
      },
    });
  } catch (error) {
    handleServiceError(error, 'GET /api/music/upload');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch uploads'),
      { status: 500 }
    );
  }
}
