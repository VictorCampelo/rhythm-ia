import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'rhyffy';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://data.rhyffy.com';

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.warn('R2 credentials not configured. File uploads will fail.');
}

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
});

export async function uploadToR2(file: File, path: string): Promise<string> {
  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: path,
      Body: buffer,
      ContentType: file.type,
      CacheControl: 'public, max-age=31536000',
      Metadata: {
        'Access-Control-Allow-Origin': '*',
      },
    });

    await s3Client.send(command);

    return `${R2_PUBLIC_URL}/${path}`;
  } catch (error) {
    console.error('Error uploading to R2:', error);
    throw new Error('Failed to upload file to R2');
  }
}

export async function uploadBufferToR2(
  buffer: Buffer,
  path: string,
  contentType: string
): Promise<string> {
  try {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: path,
      Body: buffer,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000',
      Metadata: {
        'Access-Control-Allow-Origin': '*',
      },
    });

    await s3Client.send(command);

    return `${R2_PUBLIC_URL}/${path}`;
  } catch (error) {
    console.error('Error uploading buffer to R2:', error);
    throw new Error('Failed to upload buffer to R2');
  }
}
