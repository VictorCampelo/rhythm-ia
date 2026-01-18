import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../r2';

interface PresignOptions {
  bucketName: string;
  key: string;
  expiresInSeconds?: number;
  contentType?: string;
}

export async function createPresignedPutUrl({
  bucketName,
  key,
  expiresInSeconds = 3600,
  contentType = 'application/json',
}: PresignOptions) {
  // No longer need to create s3Client here

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: expiresInSeconds,
    unhoistableHeaders: new Set(['content-type']),
  });

  return {
    uploadUrl,
    headers: {
      'Content-Type': contentType,
    },
  };
}
