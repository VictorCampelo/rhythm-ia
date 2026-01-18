import { studioSaveSchema } from '@/lib/schemas/studio';
import { StudioService } from '@/lib/services/studio-service';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { ApiContext, withAuthAndValidation } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withAuthAndValidation(
  studioSaveSchema,
  async (request: NextRequest, data, { user }: ApiContext) => {
    try {
      const premiumFeatures = await getUserPremiumFeatures(user.email);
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

      const formData = await request.formData();

      try {
        const { songId } = await StudioService.saveMusic({
          userId: user.id,
          userEmail: user.email,
          title: data.title,
          artist: data.artist,
          genre: data.genre,
          tags: data.tags,
          studioDataUrl: data.studioDataUrl,
          backgroundImage: formData.get('backgroundImage') as File | null,
          audioFile: formData.get('audioFile') as File | null,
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
);
