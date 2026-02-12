// Helper to convert R2 URLs to proxy URLs for CORS
export const getProxyUrl = (url: string, format: 'json' | 'audio'): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=${format}`;
  }
  return url;
};
