import crypto from 'crypto';

interface PresignOptions {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  key: string;
  expiresInSeconds?: number;
  contentType?: string;
  customHost?: string;
  useBucketBoundDomain?: boolean;
}

const ISODate = (date: Date) => {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
};

const shortDate = (isoDate: string) => isoDate.substring(0, 8);

const getSignatureKey = (
  key: string,
  dateStamp: string,
  regionName: string,
  serviceName: string
) => {
  const kDate = crypto
    .createHmac('sha256', 'AWS4' + key)
    .update(dateStamp)
    .digest();
  const kRegion = crypto
    .createHmac('sha256', kDate)
    .update(regionName)
    .digest();
  const kService = crypto
    .createHmac('sha256', kRegion)
    .update(serviceName)
    .digest();
  return crypto.createHmac('sha256', kService).update('aws4_request').digest();
};

export function createPresignedPutUrl({
  accountId,
  accessKeyId,
  secretAccessKey,
  bucketName,
  key,
  expiresInSeconds = 3600,
  contentType = 'application/json',
  customHost,
  useBucketBoundDomain = false,
}: PresignOptions) {
  const host = customHost || `${accountId}.r2.cloudflarestorage.com`;
  const keySegments = key.split('/').map(encodeURIComponent);
  const pathSegments = useBucketBoundDomain
    ? keySegments
    : [encodeURIComponent(bucketName), ...keySegments];
  const encodedPath = `/${pathSegments.join('/')}`;

  const method = 'PUT';
  const service = 's3';
  const region = 'auto';
  const now = new Date();
  const amzDate = ISODate(now);
  const dateStamp = shortDate(amzDate);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
  const payloadHash = 'UNSIGNED-PAYLOAD';
  const canonicalHeaders =
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;

  let canonicalQuerystring = '';
  canonicalQuerystring += `X-Amz-Algorithm=AWS4-HMAC-SHA256`;
  canonicalQuerystring += `&X-Amz-Credential=${encodeURIComponent(
    `${accessKeyId}/${credentialScope}`
  )}`;
  canonicalQuerystring += `&X-Amz-Date=${amzDate}`;
  canonicalQuerystring += `&X-Amz-Expires=${expiresInSeconds}`;
  canonicalQuerystring += `&X-Amz-SignedHeaders=${signedHeaders}`;

  const canonicalRequest = [
    method,
    encodedPath,
    canonicalQuerystring,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const hashedCanonicalRequest = crypto
    .createHash('sha256')
    .update(canonicalRequest)
    .digest('hex');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    hashedCanonicalRequest,
  ].join('\n');

  const signingKey = getSignatureKey(
    secretAccessKey,
    dateStamp,
    region,
    service
  );
  const signature = crypto
    .createHmac('sha256', signingKey)
    .update(stringToSign)
    .digest('hex');

  canonicalQuerystring += `&X-Amz-Signature=${signature}`;

  const uploadUrl = `https://${host}${encodedPath}?${canonicalQuerystring}`;

  return {
    uploadUrl,
    headers: {
      'Content-Type': contentType,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
    },
  };
}
