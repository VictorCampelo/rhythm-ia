import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

interface PresignOptions {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  key: string;
  expiresInSeconds?: number;
  contentType?: string;
}

export async function createPresignedPutUrl({
  accountId,
  accessKeyId,
  secretAccessKey,
  bucketName,
  key,
  expiresInSeconds = 3600,
  contentType = 'application/json',
}: PresignOptions) {
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

  const s3Client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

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
