import { PutObjectCommand } from '@aws-sdk/client-s3';
import { R2_CONFIG, s3Client } from '../r2';

const R2_BUCKET_NAME = R2_CONFIG.bucketName;
const R2_PUBLIC_URL = R2_CONFIG.publicUrl;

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
