import {
  getUserMusicUploadsCollection,
  getUsersCollection,
} from '@/lib/database/collections';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { ApiContext, withAuth } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
const ALLOWED_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/m4a',
  'audio/webm',
];

export const POST = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const premiumFeatures = await getUserPremiumFeatures(user.email);
      if (!premiumFeatures.includes('music_upload')) {
        return NextResponse.json(
          createErrorResponse(
            'PREMIUM_REQUIRED',
            'Music upload access required. Purchase upload access in the store.'
          ),
          { status: 403 }
        );
      }

      const userMusicUploads = await getUserMusicUploadsCollection();
      const users = await getUsersCollection();

      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
      const uploadCount = await userMusicUploads.countDocuments({
        userEmail: user.email,
        uploadedAt: {
          $gte: new Date(currentMonth + '-01'),
          $lt: new Date(
            new Date(currentMonth + '-01').getTime() + 32 * 24 * 60 * 60 * 1000
          ),
        },
      });

      const uploadLimit = 10;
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

      if (!audioFile || !title || !artist || !genre) {
        return NextResponse.json(
          createErrorResponse(
            'MISSING_FIELDS',
            'Missing required fields: audioFile, title, artist, genre'
          ),
          { status: 400 }
        );
      }

      if (audioFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          createErrorResponse(
            'FILE_TOO_LARGE',
            `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`
          ),
          { status: 400 }
        );
      }

      if (!ALLOWED_TYPES.includes(audioFile.type)) {
        return NextResponse.json(
          createErrorResponse(
            'INVALID_FILE_TYPE',
            `Invalid file type. Allowed types: ${ALLOWED_TYPES.join(', ')}`
          ),
          { status: 400 }
        );
      }

      const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const uploadData = {
        uploadId,
        title,
        artist,
        genre,
        tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
        isPublic,
        userEmail: user.email,
        uploadedAt: new Date(),
        fileSize: audioFile.size,
        fileName: audioFile.name,
        mimeType: audioFile.type,
        status: 'processing',
        duration: null,
        bpm: null,
        audioUrl: null,
        previewUrl: null,
        waveformData: null,
        isProcessed: false,
        processedAt: null,
        notesData: { easy: [], medium: [], hard: [] },
        difficulty: null,
        isPlayable: false,
      };

      await userMusicUploads.insertOne(uploadData as any);

      await users.updateOne(
        { email: user.email },
        {
          $inc: { uploadCount: 1 } as any,
          $set: { lastUploadAt: new Date() } as any,
        }
      );

      return NextResponse.json(
        createSuccessResponse({
          success: true,
          uploadId,
          message:
            'Music uploaded successfully. Processing will begin shortly.',
          status: 'processing',
        })
      );
    } catch (error) {
      handleServiceError(error, 'POST /api/musics/upload');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to upload music'),
        { status: 500 }
      );
    }
  }
);

export const GET = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const userMusicUploads = await getUserMusicUploadsCollection();

      const uploads = await userMusicUploads
        .find({ userEmail: user.email })
        .sort({ uploadedAt: -1 })
        .limit(50)
        .toArray();

      const currentMonth = new Date().toISOString().slice(0, 7);
      const currentMonthUploads = await userMusicUploads.countDocuments({
        userEmail: user.email,
        uploadedAt: {
          $gte: new Date(currentMonth + '-01'),
          $lt: new Date(
            new Date(currentMonth + '-01').getTime() + 32 * 24 * 60 * 60 * 1000
          ),
        },
      });

      return NextResponse.json(
        createSuccessResponse({
          uploads: uploads.map((upload: any) => ({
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
        })
      );
    } catch (error) {
      handleServiceError(error, 'GET /api/musics/upload');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to fetch uploads'),
        { status: 500 }
      );
    }
  }
);
