import { authOptions } from '@/lib/auth';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { createPresignedPutUrl } from '@/lib/utils/r2-presign';
import { rateLimit } from '@/lib/utils/rate-limiter';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { withSecurity } from '@/lib/utils/api-utils';

// Map content types to file extensions
function getExtensionForContentType(contentType: string): string {
  const extensionMap: Record<string, string> = {
    'application/json': 'json',
    'audio/mpeg': 'mp3',
    'audio/mp3': 'mp3',
    'audio/wav': 'wav',
    'audio/wave': 'wav',
    'audio/ogg': 'ogg',
    'audio/webm': 'webm',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  return extensionMap[contentType] || 'bin';
}

// Get folder based on content type
function getFolderForContentType(contentType: string): string {
  if (contentType.startsWith('audio/')) return 'audio';
  if (contentType.startsWith('image/')) return 'images';
  return 'studio-data';
}

export const POST = withSecurity(async (request: NextRequest) => {
  // Rate limit: 5 requests per minute per IP for generating upload URLs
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

    // Parse request body for contentType
    let contentType = 'application/json';
    try {
      const body = await request.json();
      if (body.contentType) {
        contentType = body.contentType;
      }
    } catch {
      // If no body or invalid JSON, default to application/json
    }

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const extension = getExtensionForContentType(contentType);
    const folder = getFolderForContentType(contentType);
    const key = `temp/${folder}/${tempId}.${extension}`;

    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME;
    const publicBaseUrl = process.env.R2_PUBLIC_URL;

    const missingVars = [];
    if (!accountId) missingVars.push('R2_ACCOUNT_ID');
    if (!accessKeyId) missingVars.push('R2_ACCESS_KEY_ID');
    if (!secretAccessKey) missingVars.push('R2_SECRET_ACCESS_KEY');
    if (!bucketName) missingVars.push('R2_BUCKET_NAME');
    if (!publicBaseUrl) missingVars.push('R2_PUBLIC_URL');

    if (missingVars.length > 0) {
      throw new Error(`R2 configuration missing: ${missingVars.join(', ')}`);
    }

    const { uploadUrl, headers } = await createPresignedPutUrl({
      bucketName: bucketName!,
      key,
      contentType,
    });

    const publicUrlObj = new URL(publicBaseUrl!);
    const publicUrl = `${publicUrlObj.origin.replace(/\/$/, '')}/${key}`;

    return NextResponse.json(
      createSuccessResponse({
        uploadUrl,
        publicUrl,
        key,
        method: 'PUT',
        headers,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/studio/get-upload-url');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to generate upload URL'),
      { status: 500 }
    );
  }
});
