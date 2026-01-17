import { authOptions } from '@/lib/auth';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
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

    const r2Endpoint = process.env.R2_ENDPOINT;
    const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID;
    const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const r2BucketName = process.env.R2_BUCKET_NAME;

    if (!r2Endpoint || !r2AccessKeyId || !r2SecretAccessKey || !r2BucketName) {
      throw new Error('R2 configuration missing');
    }

    const uploadUrl = `${r2Endpoint}/${r2BucketName}/${key}`;
    const publicUrl = `https://data.rhyffy.com/${key}`;

    return NextResponse.json(
      createSuccessResponse({
        uploadUrl,
        publicUrl,
        key,
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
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
