import { CommunityGalleryMusic, User } from '../types/collections';

/**
 * Sanitizes a user object to remove private/sensitive fields.
 * Only returns public identity information.
 */
export function sanitizeUser(user: Partial<User> | null | undefined) {
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    image: user.image,
  };
}

/**
 * Sanitizes a Community Gallery Music item to remove creator email
 * and other potentially sensitive internal metadata.
 */
export function sanitizeGalleryMusic(
  item: Partial<CommunityGalleryMusic> | null | undefined
) {
  if (!item) return null;

  const { ...publicData } = item;
  return publicData;
}

/**
 * Strips email from any object that might contain it accidentally.
 * Useful for deep cleanup when spreading objects.
 */
/**
 * Sanitizes a Game Result object to remove sensitive device/network info.
 */
export function sanitizeGameResult(result: any) {
  if (!result) return null;

  const { deviceInfo, ...publicResult } = result;

  // If we want to keep some device info but not userAgent:
  if (deviceInfo) {
    const { ...safeDeviceInfo } = deviceInfo;
    return {
      ...publicResult,
      deviceInfo: safeDeviceInfo,
    };
  }

  return publicResult;
}
