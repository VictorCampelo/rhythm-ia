import { gunzipSync, gzipSync } from 'zlib';

export function compressDataServer(data: any): string {
  const jsonString = JSON.stringify(data);
  const buffer = Buffer.from(jsonString, 'utf-8');
  const compressed = gzipSync(buffer);
  return compressed.toString('base64');
}

export function decompressDataServer(compressedBase64: string): any {
  const buffer = Buffer.from(compressedBase64, 'base64');
  const decompressed = gunzipSync(buffer);
  const jsonString = decompressed.toString('utf-8');
  return JSON.parse(jsonString);
}
