// Feature flags for testing and development
export const UPLOADS_TEST_MODE =
  process.env.NEXT_PUBLIC_UPLOADS_TEST_MODE === 'true' || true;
export const LIBRARY_TEST_MODE =
  process.env.NEXT_PUBLIC_LIBRARY_TEST_MODE === 'true' || false;
export const GAME_TEST_MODE =
  process.env.NEXT_PUBLIC_GAME_TEST_MODE === 'true' || false;
