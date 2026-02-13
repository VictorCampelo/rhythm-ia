export enum RouteSecurity {
  PUBLIC = 'public',
  AUTHENTICATED = 'authenticated',
  PREMIUM = 'premium',
}

export const ROUTE_CONFIG: Record<string, RouteSecurity> = {
  '/': RouteSecurity.PUBLIC,
  '/settings': RouteSecurity.PUBLIC,
  '/store': RouteSecurity.AUTHENTICATED,
  '/profile': RouteSecurity.AUTHENTICATED,
  '/achievements': RouteSecurity.AUTHENTICATED,
  '/songs': RouteSecurity.PREMIUM,
  '/game': RouteSecurity.PREMIUM,
  '/studio': RouteSecurity.PREMIUM,
  '/community': RouteSecurity.PREMIUM,
  '/seasons': RouteSecurity.PREMIUM,
  '/leaderboards': RouteSecurity.PREMIUM,
};

export function getRouteSecurity(pathname: string): RouteSecurity {
  // Check exact matches first
  if (ROUTE_CONFIG[pathname]) {
    return ROUTE_CONFIG[pathname];
  }

  // Check prefix matches (longest prefix wins)
  const sortedPrefixes = Object.keys(ROUTE_CONFIG)
    .filter(route => route !== '/') // Handle root separately
    .sort((a, b) => b.length - a.length);

  for (const prefix of sortedPrefixes) {
    if (pathname.startsWith(prefix)) {
      return ROUTE_CONFIG[prefix];
    }
  }

  // Default to PUBLIC for root or unknown, or AUTHENTICATED?
  // User asked for specific pages to be blocked.
  // "Tabs should be shown with a block inside them" implies we probably want default to be PUBLIC or AUTHENTICATED, and specific ones PREMIUM.
  // Let's rely on the config. If not in config, let's assume AUTHENTICATED for safety in this app (since it's a game app),
  // but maybe PUBLIC is safer to not break random pages?
  // Given the user said "home needs to be public", implies others are NOT public.
  // Let's return PREMIUM for unknown/unmatched to be safe? Or AUTHENTICATED.

  return RouteSecurity.AUTHENTICATED;
}
