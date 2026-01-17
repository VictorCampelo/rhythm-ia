import { authOptions } from '@/lib/auth';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { createPresignedPutUrl } from '@/lib/utils/r2-presign';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in'),
        { status: 401 }
      );
    }

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const key = `temp/studio-data/${tempId}.json`;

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

    const defaultHost = `${accountId}.r2.cloudflarestorage.com`;
    const publicUrlObj = new URL(publicBaseUrl!);
    const isCustomDomain = publicUrlObj.host !== defaultHost;

    const { uploadUrl, headers } = createPresignedPutUrl({
      accountId: accountId!,
      accessKeyId: accessKeyId!,
      secretAccessKey: secretAccessKey!,
      bucketName: bucketName!,
      key,
      contentType: 'application/json',
      customHost: isCustomDomain ? publicUrlObj.host : undefined,
      useBucketBoundDomain: isCustomDomain,
    });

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
}
