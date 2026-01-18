export const ACCESS_LEVELS = {
  FREE: 'free',
  PREMIUM: 'premium',
  PREMIUM_PLUS: 'premium_plus',
} as const;

export type AccessLevel = (typeof ACCESS_LEVELS)[keyof typeof ACCESS_LEVELS];

export const SUBSCRIPTION_TYPES = {
  PREMIUM_MONTHLY: 'premium_monthly',
  PREMIUM_YEARLY: 'premium_yearly',
  PREMIUM_PLUS_MONTHLY: 'premium_plus_monthly',
  PREMIUM_PLUS_YEARLY: 'premium_plus_yearly',
} as const;

export type SubscriptionType =
  (typeof SUBSCRIPTION_TYPES)[keyof typeof SUBSCRIPTION_TYPES];

export const FEATURE_ACCESS = {
  // Studio Features
  STUDIO_BASIC: ACCESS_LEVELS.PREMIUM,
  STUDIO_ADVANCED: ACCESS_LEVELS.PREMIUM,
  STUDIO_CREATOR_TOOLS: ACCESS_LEVELS.PREMIUM_PLUS,

  // Upload Features
  UPLOAD_BASIC: ACCESS_LEVELS.PREMIUM,
  UPLOAD_UNLIMITED: ACCESS_LEVELS.PREMIUM,
  UPLOAD_PRIORITY: ACCESS_LEVELS.PREMIUM_PLUS,

  // Music Access
  MUSIC_LIBRARY_BASIC: ACCESS_LEVELS.FREE,
  MUSIC_LIBRARY_FULL: ACCESS_LEVELS.PREMIUM,
  MUSIC_EXCLUSIVE: ACCESS_LEVELS.PREMIUM_PLUS,
  MUSIC_PREMIUM_SONGS: ACCESS_LEVELS.PREMIUM,
  MUSIC_EXCLUSIVE_SONGS: ACCESS_LEVELS.PREMIUM_PLUS,
  MUSIC_SEASONAL_CONTENT: ACCESS_LEVELS.PREMIUM,
  MUSIC_WEEKLY_CONTENT: ACCESS_LEVELS.PREMIUM,

  // Game Features
  GAME_BASIC: ACCESS_LEVELS.FREE,
  GAME_PRACTICE_MODE: ACCESS_LEVELS.PREMIUM,
  GAME_REPLAY_SYSTEM: ACCESS_LEVELS.PREMIUM,
  GAME_ADVANCED_STATS: ACCESS_LEVELS.PREMIUM,
  GAME_CREATOR_MODE: ACCESS_LEVELS.PREMIUM_PLUS,

  // Community Features
  COMMUNITY_BASIC: ACCESS_LEVELS.FREE,
  COMMUNITY_COMMENTS: ACCESS_LEVELS.PREMIUM,
  COMMUNITY_CREATOR_CONTENT: ACCESS_LEVELS.PREMIUM_PLUS,

  // Points & Rewards
  POINTS_BASIC: ACCESS_LEVELS.FREE,
  POINTS_DOUBLE: ACCESS_LEVELS.PREMIUM,
  POINTS_BONUS: ACCESS_LEVELS.PREMIUM_PLUS,

  // User Features
  USER_PROFILE: ACCESS_LEVELS.FREE,
} as const;

export const SUBSCRIPTION_FEATURES = {
  [SUBSCRIPTION_TYPES.PREMIUM_MONTHLY]: [
    'STUDIO_ADVANCED',
    'UPLOAD_UNLIMITED',
    'MUSIC_LIBRARY_FULL',
    'MUSIC_PREMIUM_SONGS',
    'MUSIC_SEASONAL_CONTENT',
    'MUSIC_WEEKLY_CONTENT',
    'GAME_PRACTICE_MODE',
    'GAME_REPLAY_SYSTEM',
    'GAME_ADVANCED_STATS',
    'COMMUNITY_COMMENTS',
    'POINTS_DOUBLE',
  ],
  [SUBSCRIPTION_TYPES.PREMIUM_YEARLY]: [
    'STUDIO_ADVANCED',
    'UPLOAD_UNLIMITED',
    'MUSIC_LIBRARY_FULL',
    'MUSIC_PREMIUM_SONGS',
    'MUSIC_SEASONAL_CONTENT',
    'MUSIC_WEEKLY_CONTENT',
    'GAME_PRACTICE_MODE',
    'GAME_REPLAY_SYSTEM',
    'GAME_ADVANCED_STATS',
    'COMMUNITY_COMMENTS',
    'POINTS_DOUBLE',
  ],
  [SUBSCRIPTION_TYPES.PREMIUM_PLUS_MONTHLY]: [
    'STUDIO_ADVANCED',
    'STUDIO_CREATOR_TOOLS',
    'UPLOAD_UNLIMITED',
    'UPLOAD_PRIORITY',
    'MUSIC_LIBRARY_FULL',
    'MUSIC_EXCLUSIVE',
    'MUSIC_PREMIUM_SONGS',
    'MUSIC_EXCLUSIVE_SONGS',
    'MUSIC_SEASONAL_CONTENT',
    'MUSIC_WEEKLY_CONTENT',
    'GAME_PRACTICE_MODE',
    'GAME_REPLAY_SYSTEM',
    'GAME_ADVANCED_STATS',
    'GAME_CREATOR_MODE',
    'COMMUNITY_COMMENTS',
    'COMMUNITY_CREATOR_CONTENT',
    'POINTS_DOUBLE',
    'POINTS_BONUS',
  ],
  [SUBSCRIPTION_TYPES.PREMIUM_PLUS_YEARLY]: [
    'STUDIO_ADVANCED',
    'STUDIO_CREATOR_TOOLS',
    'UPLOAD_UNLIMITED',
    'UPLOAD_PRIORITY',
    'MUSIC_LIBRARY_FULL',
    'MUSIC_EXCLUSIVE',
    'MUSIC_PREMIUM_SONGS',
    'MUSIC_EXCLUSIVE_SONGS',
    'MUSIC_SEASONAL_CONTENT',
    'MUSIC_WEEKLY_CONTENT',
    'GAME_PRACTICE_MODE',
    'GAME_REPLAY_SYSTEM',
    'GAME_ADVANCED_STATS',
    'GAME_CREATOR_MODE',
    'COMMUNITY_COMMENTS',
    'COMMUNITY_CREATOR_CONTENT',
    'POINTS_DOUBLE',
    'POINTS_BONUS',
  ],
} as const;

export const FEATURE_DESCRIPTIONS = {
  STUDIO_BASIC: 'Criação básica de mapas de ritmo',
  STUDIO_ADVANCED: 'Ferramentas avançadas de criação',
  STUDIO_CREATOR_TOOLS: 'Ferramentas profissionais para criadores',

  UPLOAD_BASIC: 'Upload limitado de músicas',
  UPLOAD_UNLIMITED: 'Upload ilimitado de músicas',
  UPLOAD_PRIORITY: 'Processamento prioritário de uploads',

  MUSIC_LIBRARY_BASIC: 'Acesso à biblioteca básica',
  MUSIC_LIBRARY_FULL: 'Acesso completo à biblioteca',
  MUSIC_EXCLUSIVE: 'Músicas exclusivas premium',
  MUSIC_PREMIUM_SONGS: 'Músicas premium selecionadas',
  MUSIC_EXCLUSIVE_SONGS: 'Músicas exclusivas para criadores',
  MUSIC_SEASONAL_CONTENT: 'Conteúdo sazonal e temporadas',
  MUSIC_WEEKLY_CONTENT: 'Conteúdo semanal e desafios',

  GAME_BASIC: 'Modo de jogo básico',
  GAME_PRACTICE_MODE: 'Modo prática ilimitado',
  GAME_REPLAY_SYSTEM: 'Sistema de replay',
  GAME_ADVANCED_STATS: 'Estatísticas avançadas',
  GAME_CREATOR_MODE: 'Modo criador para desenvolvedores',

  COMMUNITY_BASIC: 'Visualização da comunidade',
  COMMUNITY_COMMENTS: 'Sistema de comentários',
  COMMUNITY_CREATOR_CONTENT: 'Conteúdo exclusivo de criadores',

  POINTS_BASIC: 'Sistema básico de pontos',
  POINTS_DOUBLE: 'Pontos em dobro',
  POINTS_BONUS: 'Bônus especiais de pontos',
} as const;

export const ACCESS_MESSAGES = {
  [ACCESS_LEVELS.FREE]: {
    title: 'Recurso Gratuito',
    description: 'Este recurso está disponível para todos os usuários',
    icon: '🔓',
  },
  [ACCESS_LEVELS.PREMIUM]: {
    title: 'Recurso Premium',
    description: 'Assine o plano Premium para acessar este recurso',
    icon: '⭐',
  },
  [ACCESS_LEVELS.PREMIUM_PLUS]: {
    title: 'Recurso Premium Plus',
    description: 'Assine o plano Premium Plus para acessar este recurso',
    icon: '��',
  },
} as const;
