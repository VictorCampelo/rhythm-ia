import {
  getUserMusicsCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { ApiContext, withAuth } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

/**
 * PATCH /api/user/collection/update
 * Updates a user's music collection item (isPublic status, etc.)
 */
export const PATCH = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const body = await request.json();
      const { songId, isPublic } = body;

      if (!songId || typeof isPublic !== 'boolean') {
        return NextResponse.json(
          createErrorResponse(
            'MISSING_FIELDS',
            'Missing required fields: songId, isPublic'
          ),
          { status: 400 }
        );
      }

      const userMusics = await getUserMusicsCollection();

      // Verify the music belongs to the user
      const music = await userMusics.findOne({
        songId,
        userId: user.id,
      });

      if (!music) {
        return NextResponse.json(
          createErrorResponse('NOT_FOUND', 'Music not found or access denied'),
          { status: 404 }
        );
      }

      // Update the music
      await userMusics.updateOne(
        { songId, userId: user.id },
        {
          $set: {
            isPublic,
            updatedAt: new Date(),
          },
        }
      );

      return NextResponse.json(
        createSuccessResponse({
          success: true,
          message: 'Music updated successfully',
        })
      );
    } catch (error) {
      handleServiceError(error, 'PATCH /api/user/collection/update');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to update music'),
        { status: 500 }
      );
    }
  }
);
