import { authOptions } from '@/lib/auth';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { uploadBufferToR2 } from '@/lib/utils/r2-upload';
import { rateLimit } from '@/lib/utils/rate-limiter';
import { withSecurity } from '@/lib/utils/api-utils';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withSecurity(async (request: NextRequest) => {
  // Rate limit: 5 uploads per minute per IP
  const rateLimitResponse = await rateLimit(request, 5, 60000);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in'),
        { status: 401 }
      );
    }

    const { getUserPremiumFeatures } = await import(
      '@/lib/services/user-service'
    );
    const premiumFeatures = await getUserPremiumFeatures(session.user.email);

    if (!premiumFeatures.includes('studio_access')) {
      return NextResponse.json(
        createErrorResponse('PREMIUM_REQUIRED', 'Studio access required'),
        { status: 403 }
      );
    }

    const body = await request.json();
    const { studioData } = body;

    if (!studioData) {
      return NextResponse.json(
        createErrorResponse('MISSING_DATA', 'Studio data is required'),
        { status: 400 }
      );
    }

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const jsonBuffer = Buffer.from(JSON.stringify(studioData));
    const jsonPath = `temp/studio-data/${tempId}.json`;

    const url = await uploadBufferToR2(
      jsonBuffer,
      jsonPath,
      'application/json'
    );

    return NextResponse.json(
      createSuccessResponse({
        url,
        tempId,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/studio/upload-data');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to upload studio data'),
      { status: 500 }
    );
  }
});
