export const PREMIUM_LIMITS = {
  studio_songs: {
    premium: 20,
    premium_plus: 100,
  },
} as const;

export const SUBSCRIPTION_PLANS = [
  {
    id: 'premium_monthly',
    name: 'Premium Mensal',
    price: 2990,
    interval: 'monthly',
    features: [
      { name: 'premiumSongs', icon: 'Music' },
      { name: 'studioAccess', icon: 'Mic' },
      { name: 'advancedStats', icon: 'BarChart3' },
      { name: 'practiceMode', icon: 'Target' },
      { name: 'customThemes', icon: 'Palette' },
      { name: 'earlyAccess', icon: 'Rocket' },
    ],
    limits: {
      studio_songs: PREMIUM_LIMITS.studio_songs.premium,
      upload_limit: -1, // Unlimited
    },
  },
  {
    id: 'premium_yearly',
    name: 'Premium Anual',
    price: 23920,
    originalPrice: 29900,
    discount: 20,
    interval: 'yearly',
    popular: true,
    features: [
      { name: 'premiumSongs', icon: 'Music' },
      { name: 'studioAccess', icon: 'Mic' },
      { name: 'advancedStats', icon: 'BarChart3' },
      { name: 'practiceMode', icon: 'Target' },
      { name: 'customThemes', icon: 'Palette' },
      { name: 'earlyAccess', icon: 'Rocket' },
    ],
    limits: {
      studio_songs: PREMIUM_LIMITS.studio_songs.premium,
      upload_limit: -1, // Unlimited
    },
  },
  {
    id: 'premium_plus_monthly',
    name: 'Premium Plus Mensal',
    price: 4990,
    interval: 'monthly',
    features: [
      { name: 'premiumSongs', icon: 'Music' },
      { name: 'studioAccess', icon: 'Mic' },
      { name: 'advancedStats', icon: 'BarChart3' },
      { name: 'practiceMode', icon: 'Target' },
      { name: 'customThemes', icon: 'Palette' },
      { name: 'earlyAccess', icon: 'Rocket' },
      { name: 'creatorTools', icon: 'Sparkles' },
    ],
    limits: {
      studio_songs: PREMIUM_LIMITS.studio_songs.premium_plus,
      upload_limit: -1, // Unlimited
    },
  },
  {
    id: 'premium_plus_yearly',
    name: 'Premium Plus Anual',
    price: 37420,
    originalPrice: 49900,
    discount: 25,
    interval: 'yearly',
    bestValue: true,
    features: [
      { name: 'premiumSongs', icon: 'Music' },
      { name: 'studioAccess', icon: 'Mic' },
      { name: 'advancedStats', icon: 'BarChart3' },
      { name: 'practiceMode', icon: 'Target' },
      { name: 'customThemes', icon: 'Palette' },
      { name: 'earlyAccess', icon: 'Rocket' },
      { name: 'creatorTools', icon: 'Sparkles' },
    ],
    limits: {
      studio_songs: PREMIUM_LIMITS.studio_songs.premium_plus,
      upload_limit: -1, // Unlimited
    },
  },
];
