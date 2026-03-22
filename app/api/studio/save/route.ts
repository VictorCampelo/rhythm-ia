import { PREMIUM_LIMITS } from '@/lib/config/subscription';
import { getUsersCollection } from '@/lib/database/collections';
import { studioSaveSchema } from '@/lib/schemas/studio';
import { StudioService } from '@/lib/services/studio-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import {
  ApiContext,
  withAuthAndValidation,
  withSecurity,
} from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { isRateLimited, rateLimitResponse } from '@/lib/utils/rate-limiter';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withSecurity(
  withAuthAndValidation(
    studioSaveSchema,
    async (request: NextRequest, data, { user }: ApiContext) => {
      try {
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
        const ratelimit = isRateLimited(ip, 3, 60000); // 3 saves per minute
        if (!ratelimit.success) {
          return rateLimitResponse(ratelimit.retryAfter);
        }

        const users = await getUsersCollection();
        const userDoc = await users.findOne({ email: user.email });

        const hasActiveSubscription = userDoc?.hasActiveSubscription || false;
        const subscriptionExpiry = userDoc?.subscriptionExpiresAt
          ? new Date(userDoc.subscriptionExpiresAt)
          : null;
        const isSubscriptionValid =
          hasActiveSubscription &&
          subscriptionExpiry &&
          subscriptionExpiry > new Date();

        if (!isSubscriptionValid) {
          return NextResponse.json(
            createErrorResponse(
              'SUBSCRIPTION_REQUIRED',
              'Active subscription required to save music in the studio.'
            ),
            { status: 403 }
          );
        }

        const subscriptionType = userDoc?.subscriptionType || '';
        const isPremiumPlus = subscriptionType.includes('plus');
        const maxSongs = isPremiumPlus
          ? PREMIUM_LIMITS.studio_songs.premium_plus
          : PREMIUM_LIMITS.studio_songs.premium;

        if (!data.isUpdate) {
          const { connectToDatabase } = await import(
            '@/lib/database/connection'
          );
          const { db } = await connectToDatabase();
          const musicCollection = db.collection('music');

          const userSongsCount = await musicCollection.countDocuments({
            creatorEmail: user.email,
            isStudioCreated: true,
          });

          if (userSongsCount >= maxSongs) {
            return NextResponse.json(
              createErrorResponse(
                'LIMIT_REACHED',
                `You have reached your studio limit of ${maxSongs} songs. ${isPremiumPlus ? 'This is the maximum limit.' : 'Upgrade to Premium Plus for 100 songs.'}`
              ),
              { status: 403 }
            );
          }
        }

        try {
          const { songId } = await StudioService.saveMusic({
            userId: user.id,
            userEmail: user.email,
            title: data.title,
            artist: data.artist,
            genre: data.genre,
            tags: data.tags,
            studioDataUrl: data.studioDataUrl,
            backgroundImageUrl: data.imageUrl || null,
            audioFileUrl: data.audioUrl || null,
            isUpdate: data.isUpdate,
            existingSongId: data.songId,
          });

          return NextResponse.json(
            createSuccessResponse({
              success: true,
              musicId: songId,
              message: 'Music saved successfully',
            })
          );
        } catch (error: any) {
          const errorMap: Record<
            string,
            { code: string; message: string; status: number }
          > = {
            AUDIO_TOO_LARGE: {
              code: 'AUDIO_TOO_LARGE',
              message: 'Audio file must be less than 50MB',
              status: 400,
            },
            INVALID_AUDIO_TYPE: {
              code: 'INVALID_AUDIO_TYPE',
              message: 'Audio file must be MP3, WAV, or OGG',
              status: 400,
            },
            IMAGE_TOO_LARGE: {
              code: 'IMAGE_TOO_LARGE',
              message: 'Background image must be less than 10MB',
              status: 400,
            },
            INVALID_IMAGE_TYPE: {
              code: 'INVALID_IMAGE_TYPE',
              message: 'Background image must be JPEG, PNG, or WebP',
              status: 400,
            },
            MISSING_AUDIO_FILE: {
              code: 'MISSING_FIELDS',
              message: 'Audio file is required for new music',
              status: 400,
            },
            FAILED_TO_FETCH_STUDIO_DATA: {
              code: 'INVALID_DATA',
              message: 'Failed to load studio data',
              status: 400,
            },
          };

          const mappedError = errorMap[error.message];
          if (mappedError) {
            return NextResponse.json(
              createErrorResponse(mappedError.code, mappedError.message),
              { status: mappedError.status }
            );
          }
          throw error;
        }
      } catch (error) {
        handleServiceError(error, 'POST /api/studio/save');
        return NextResponse.json(
          createErrorResponse('INTERNAL_ERROR', 'Failed to save music'),
          { status: 500 }
        );
      }
    }
  )
);
