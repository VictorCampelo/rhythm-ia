# API Documentation - Rhythm Game

## Overview

This document provides a comprehensive overview of the Rhythm Game API structure, endpoints, patterns, and recommendations for standardization and organization.

## Architecture

### Technology Stack

- **Framework**: Next.js 15.5.9 with App Router
- **Database**: MongoDB with TypeScript interfaces
- **Authentication**: NextAuth.js with Google and GitHub providers
- **Payment**: Stripe integration
- **File Storage**: Cloudflare R2

### Directory Structure

```
app/
├── api/                          # API routes
│   ├── achievements/            # Achievement management
│   ├── admin/                   # Admin operations
│   ├── auth/                    # Authentication endpoints
│   ├── comments/                # Comment system
│   ├── community-results/       # Community game results
│   ├── community-stats/         # Community statistics
│   ├── daily-challenges/        # Daily challenges
│   ├── game-results/            # Game results management
│   ├── leaderboard/             # Leaderboard system
│   ├── music/                   # Music upload/management
│   ├── music-mastery/           # Music mastery tracking
│   ├── musics/                  # Music catalog
│   ├── premium-features/        # Premium features
│   ├── premium-status/          # Premium status checking
│   ├── r2-proxy/                # File storage proxy
│   ├── seasons/                 # Season management
│   ├── seeds/                   # Database seeding
│   ├── songs-stats/             # Song statistics
│   ├── store/                   # In-app store
│   ├── stripe/                  # Stripe webhooks
│   ├── studio/                  # Studio submissions
│   ├── subscription-plans/     # Subscription management
│   ├── update-music-seasons/    # Music season updates
│   ├── user-achievements/       # User achievements
│   ├── user-points/             # User points system
│   ├── user-song-stats/         # User song statistics
│   ├── user-stats/              # User statistics
│   └── users/                   # User management
├── lib/
│   ├── database/                # Database connection and collections
│   ├── services/                # Business logic services
│   ├── types/                   # TypeScript type definitions
│   └── utils/                   # Utility functions
```

## API Endpoints

### Authentication

- `GET/POST /api/auth/[...nextauth]` - NextAuth.js handler
- Providers: Google, GitHub (configurable via environment variables)

### Music Management

- `GET /api/musics` - Get music catalog with filtering options
  - Query params: `includeUserStats`, `includeSeasons`, `excludePremium`, `limit`, `period`
- `POST /api/music/upload` - Upload new music (admin/studio)
- `GET /api/music-mastery/[songId]` - Get music mastery data for specific song

### Game Results

- `POST /api/game-results` - Submit game result
- `GET /api/game-results` - Get user game history/best scores
  - Query params: `type` (history/best), `limit`, `page`
- `GET /api/game-results/[resultId]` - Get specific game result
- `POST /api/game-results/[resultId]/like` - Like/unlike game result
- `GET /api/game-results/[resultId]/comments` - Get result comments
- `POST /api/game-results/[resultId]/comments` - Add comment to result

### Leaderboard

- `GET /api/leaderboard` - Get global leaderboard
  - Query params: `period`, `platform`, `page`, `limit`
- `GET /api/leaderboard/[songId]` - Get song-specific leaderboard

### User Management

- `GET /api/users/[userId]` - Get user profile
- `GET /api/users/[userId]/stats` - Get user statistics
- `GET /api/users/[userId]/achievements` - Get user achievements
- `GET /api/user-stats` - Get current user stats
- `GET /api/user-achievements` - Get current user achievements
- `GET /api/user-points` - Get current user points

### Premium Features

- `GET /api/premium-status` - Check premium status
- `GET /api/premium-features` - Get available premium features
- `POST /api/premium-features/purchase` - Purchase premium feature

### Store & Subscriptions

- `GET /api/store/subscription` - Get subscription plans
- `POST /api/store/subscription` - Subscribe to plan
- `GET /api/store/exclusive-music` - Get exclusive music
- `POST /api/store/purchase` - Purchase music with points
- `POST /api/store/purchase-ad-free` - Purchase ad-free experience

### Seasons

- `GET /api/seasons` - Get all seasons
- `GET /api/seasons/[seasonId]` - Get specific season
- `GET /api/seasons/[seasonId]/stats` - Get season statistics

### Daily Challenges

- `GET /api/daily-challenges` - Get daily challenges
- `POST /api/daily-challenges` - Create daily challenge (admin)

### Achievements

- `GET /api/achievements` - Get all achievements
- `POST /api/achievements` - Create achievement (admin)

### Community Features

- `GET /api/community-results` - Get community game results
- `GET /api/community-stats` - Get community statistics
- `POST /api/comments/[commentId]` - Update/delete comment

### Admin Operations

- `POST /api/admin/seed-musics` - Seed music database
- `POST /api/admin/seed-premium-music` - Seed premium music
- `POST /api/admin/update-music-premium` - Update music premium status
- `POST /api/admin/fix-music-premium-status` - Fix premium status issues

### Stripe Integration

- `POST /api/stripe/create-checkout-session` - Create Stripe checkout
- `POST /api/stripe/webhook` - Handle Stripe webhooks

### File Storage

- `GET /api/r2-proxy` - Proxy for Cloudflare R2 files

## Data Models

### Core Entities

#### User

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Music

```typescript
interface Music {
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: number;
  musicUrl: string;
  imageUrl: string;
  jsonUrl: string;
  seasonId?: string;
  duration?: number;
  isPremium?: boolean;
  premiumLevel?: 'basic' | 'premium' | 'premium_plus';
  requiresSubscription?: boolean;
  accessLevel?: 'free' | 'premium' | 'premium_plus';
  userStats?: UserMusicStats;
}
```

#### GameResult

```typescript
interface GameResult {
  id: string;
  userId: string;
  songId: string;
  songName: string;
  score: number;
  accuracy: number;
  notes: {
    total: number;
    perfect: number;
    good: number;
    miss: number;
    ok: number;
    early: number;
  };
  maxCombo: number;
  playedAt: Date;
  difficulty: string;
  duration: number;
  seasonId?: string;
  deviceInfo?: GameResultDevice;
}
```

#### Achievement

```typescript
interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category:
    | 'score'
    | 'accuracy'
    | 'combo'
    | 'games'
    | 'time'
    | 'seasonal'
    | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  pointsReward: number;
  requirements: AchievementRequirements;
  isActive: boolean;
  isSeasonal?: boolean;
  isDaily?: boolean;
}
```

## Current Patterns & Conventions

### ✅ Good Patterns

1. **Consistent Route Structure**: All routes follow `/api/[resource]/[action]` pattern
2. **TypeScript Integration**: Strong typing with interfaces in `/lib/types/`
3. **Service Layer**: Business logic separated into service classes
4. **Authentication**: Consistent use of NextAuth.js session checking
5. **Error Handling**: Standardized error responses with proper HTTP status codes
6. **Database Collections**: Centralized collection getters in `/lib/database/`

### ⚠️ Areas for Improvement

#### 1. **Inconsistent Error Handling**

- Some routes use Portuguese error messages, others English
- Missing validation for request payloads
- No structured error response format

#### 2. **Authentication Inconsistencies**

- Some routes check `session.user.id`, others `session.user.email`
- Missing role-based access control for admin endpoints
- No API rate limiting

#### 3. **Response Format Inconsistencies**

- Different response structures across endpoints
- Missing pagination metadata in some list endpoints
- No standard API response wrapper

#### 4. **Missing Validation**

- No input validation middleware
- Missing request schema validation
- No sanitization of user inputs

#### 5. **Database Connection Issues**

- Current MongoDB connection failing (localhost:27017)
- Need to use MongoDB Atlas connection from `.env`

## Recommendations

### 1. **Standardize Error Handling**

```typescript
// Create standardized error response
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
}
```

### 2. **Implement Request Validation**

```typescript
// Add Zod validation middleware
import { z } from 'zod';

const GameResultSchema = z.object({
  songId: z.string(),
  score: z.number().min(0),
  accuracy: z.number().min(0).max(100),
  // ... other fields
});
```

### 3. **Standardize Authentication**

```typescript
// Create auth middleware
export const requireAuth = async (request: NextRequest) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new UnauthorizedError();
  }
  return session;
};
```

### 4. **Add Rate Limiting**

```typescript
// Implement rate limiting middleware
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
```

### 5. **Database Connection Fix**

- Update `.env.local` to use MongoDB Atlas connection
- Add connection retry logic
- Implement connection health checks

### 6. **API Versioning**

- Implement `/api/v1/` prefix for future compatibility
- Create migration strategy for breaking changes

### 7. **Documentation Standards**

- Add OpenAPI/Swagger documentation
- Include request/response examples
- Document error codes and meanings

### 8. **Testing Strategy**

- Add unit tests for service layer
- Implement integration tests for API endpoints
- Add API contract testing

### 9. **Monitoring & Logging**

- Implement structured logging
- Add performance monitoring
- Create health check endpoints

### 10. **Security Enhancements**

- Add CORS configuration
- Implement CSRF protection
- Add input sanitization
- Security headers middleware

## Priority Actions

### High Priority (Immediate)

1. **Fix Database Connection** - Update MongoDB connection string
2. **Standardize Error Responses** - Implement consistent error format
3. **Add Input Validation** - Implement request validation middleware
4. **Fix Authentication** - Standardize user identification (use ID consistently)

### Medium Priority (Next Sprint)

1. **API Documentation** - Add OpenAPI/Swagger docs
2. **Rate Limiting** - Implement rate limiting middleware
3. **Response Standardization** - Implement consistent response wrapper
4. **Health Checks** - Add monitoring endpoints

### Low Priority (Future)

1. **API Versioning** - Implement v1 prefix
2. **Advanced Security** - Add comprehensive security measures
3. **Performance Optimization** - Add caching and optimization
4. **Testing Suite** - Implement comprehensive testing

## Environment Configuration

### Required Environment Variables

```env
# Database
MONGODB_URI=mongodb+srv://...

# Authentication
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Service Layer Analysis

### Current Service Architecture

The application follows a service layer pattern with business logic separated from API routes:

```
app/lib/services/
├── achievement-service.ts (8.6KB)
├── auth-service.ts (1.2KB)
├── community-interaction-service.ts (9.5KB)
├── content-moderation-service.ts (4.6KB)
├── daily-challenge-service.ts (11.6KB)
├── game-result-service.ts (13KB)
├── game-security-service.ts (5.2KB)
├── music-service.ts (20.6KB)
├── premium-service.ts (3.7KB)
├── season-service.ts (1.9KB)
├── store-service.ts (14.2KB)
├── user-service.ts (3.8KB)
└── user-stats-service.ts (2.1KB)
```

### Clean Code Analysis

#### ✅ **Good Practices**

1. **Separation of Concerns**
   - Clear separation between API routes and business logic
   - Database operations abstracted in service layer
   - Consistent use of static methods for stateless operations

2. **TypeScript Integration**
   - Strong typing with proper interfaces
   - Generic database collection types
   - Type-safe method signatures

3. **Database Abstraction**
   - Centralized collection getters in `/lib/database/collections.ts`
   - Consistent MongoDB operations across services

#### ⚠️ **Clean Code Violations**

##### 1. **Long Methods and Complex Logic**

```typescript
// VIOLATION: achievement-service.ts lines 125-180+
static async checkAndUnlockAchievements(
  userId: string,
  gameResult: GameResult
): Promise<string[]> {
  // 50+ lines of complex nested logic
  // Multiple responsibilities in one method
}
```

##### 2. **Inconsistent Error Handling**

```typescript
// INCONSISTENT: user-service.ts
async getUserIdByEmail(userEmail: string): Promise<string | null> {
  try {
    // ... logic
  } catch (error) {
    console.error('Error fetching user ID by email:', error);
    return null; // Silent failure
  }
}

// VERSUS: store-service.ts
try {
  // ... logic
} catch (error) {
  // Different error handling pattern
  return { success: false, error: 'Purchase failed' };
}
```

##### 3. **Mixed Patterns**

```typescript
// INCONSISTENT: Some use class, others use object
export class AchievementService {
  static async method() { ... }
}

export const UserService = {
  async method() { ... }
};

// AND: Standalone functions
export async function getUserStats(userEmail: string) { ... }
```

##### 4. **Magic Numbers and Hardcoded Values**

```typescript
// VIOLATION: daily-challenge-service.ts
const challengeTemplates = [
  {
    targets: [30000, 50000, 75000, 100000], // Magic numbers
    rewards: [80, 100, 150, 200], // Magic numbers
  },
];

// VIOLATION: achievement-service.ts
if (result.accuracy >= 80) {
  // Magic number
  consecutiveWins++;
}
```

##### 5. **Large Parameter Lists**

```typescript
// VIOLATION: Some methods have too many parameters
static async addPoints(
  userId: string,
  amount: number,
  reason: string,
  source: 'achievement' | 'game_completion' | 'season_reward' | 'purchase' | 'bonus'
): Promise<void>
```

##### 6. **Database Query Complexity**

```typescript
// VIOLATION: music-service.ts - Complex inline queries
if (excludePremium) {
  query.$and = query.$and || [];
  query.$and.push({
    $or: [{ isPremium: { $exists: false } }, { isPremium: false }],
  });
}
```

##### 7. **Inconsistent Naming**

```typescript
// INCONSISTENT: Some use camelCase, others different patterns
getUserById(); // Good
getUserIdByEmail(); // Good but inconsistent with getUserById
getUserStats(); // Function vs method inconsistency
```

### Recommendations for Clean Code

#### 1. **Extract Method Pattern**

```typescript
// BEFORE: Long method in achievement-service.ts
static async checkAndUnlockAchievements(userId: string, gameResult: GameResult) {
  // 50+ lines of complex logic
}

// AFTER: Extract smaller methods
static async checkAndUnlockAchievements(userId: string, gameResult: GameResult) {
  const eligibleAchievements = await this.getEligibleAchievements(userId);
  const unlockedAchievements = await this.processAchievements(
    userId,
    eligibleAchievements,
    gameResult
  );
  return unlockedAchievements;
}

private static async getEligibleAchievements(userId: string) {
  // Extracted logic
}

private static async processAchievements(
  userId: string,
  achievements: Achievement[],
  gameResult: GameResult
) {
  // Extracted logic
}
```

#### 2. **Standardize Service Pattern**

```typescript
// RECOMMENDED: Consistent class-based approach
export abstract class BaseService {
  protected abstract getCollectionName(): string;

  protected async handleError(error: unknown, context: string) {
    console.error(`Error in ${context}:`, error);
    throw new ServiceError(context, error);
  }
}

export class AchievementService extends BaseService {
  protected getCollectionName(): string {
    return 'achievements';
  }

  static async getAllAchievements(): Promise<Achievement[]> {
    try {
      const achievementsCollection = await getAchievementsCollection();
      return achievementsCollection
        .find({ isActive: true })
        .sort({ rarity: 1, pointsReward: 1 })
        .toArray();
    } catch (error) {
      await this.handleError(error, 'getAllAchievements');
    }
  }
}
```

#### 3. **Constants and Configuration**

```typescript
// CREATE: lib/constants/achievements.ts
export const ACHIEVEMENT_CONSTANTS = {
  ACCURACY_THRESHOLD: 80,
  CONSECUTIVE_WIN_BONUS: 10,
  POINT_MULTIPLIER: 0.001,
} as const;

// CREATE: lib/constants/daily-challenges.ts
export const DAILY_CHALLENGE_TEMPLATES = {
  SCORE: {
    titles: ['Pontuador Diário', 'Caçador de Pontos', 'Score Master'],
    targets: [30000, 50000, 75000, 100000],
    rewards: [80, 100, 150, 200],
  },
  ACCURACY: {
    titles: ['Precisão Perfeita', 'Mira Certeira', 'Acerto Total'],
    targets: [85, 90, 95, 98],
    rewards: [100, 150, 200, 300],
  },
} as const;
```

#### 4. **Error Handling Standardization**

```typescript
// CREATE: lib/errors/service-error.ts
export class ServiceError extends Error {
  constructor(
    public readonly context: string,
    public readonly originalError?: unknown,
    message?: string
  ) {
    super(message || `Error in ${context}`);
  }
}

// CREATE: lib/utils/error-handler.ts
export const handleServiceError = (error: unknown, context: string) => {
  console.error(`Service Error [${context}]:`, error);

  if (error instanceof ServiceError) {
    throw error;
  }

  throw new ServiceError(context, error);
};
```

#### 5. **Query Builder Pattern**

```typescript
// CREATE: lib/utils/query-builder.ts
export class MusicQueryBuilder {
  private query: any = {};
  private sort: any = { title: 1 };

  static create() {
    return new MusicQueryBuilder();
  }

  excludePremium() {
    this.query.$and = this.query.$and || [];
    this.query.$and.push({
      $or: [
        { isPremium: { $exists: false } },
        { isPremium: false },
      ],
    });
    return this;
  }

  byPeriod(period: string) {
    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      this.query.createdAt = { $gte: oneWeekAgo };
      this.sort = { createdAt: -1 };
    }
    return this;
  }

  build() {
    return { query: this.query, sort: this.sort };
  }
}

// USAGE:
static async getAllMusic(options: MusicQueryOptions) {
  const { query, sort } = MusicQueryBuilder.create()
    .excludePremium(options.excludePremium)
    .byPeriod(options.period)
    .build();

  const musicsCollection = await getMusicsCollection();
  return musicsCollection.find(query).sort(sort).toArray();
}
```

#### 6. **Dependency Injection Pattern**

```typescript
// CREATE: lib/interfaces/services.ts
export interface IAchievementService {
  getAllAchievements(): Promise<Achievement[]>;
  unlockAchievement(userId: string, achievementId: string): Promise<boolean>;
}

// IMPLEMENTATION:
export class AchievementService implements IAchievementService {
  constructor(
    private readonly database: IDatabase,
    private readonly logger: ILogger,
    private readonly eventEmitter: IEventEmitter
  ) {}

  async getAllAchievements(): Promise<Achievement[]> {
    try {
      return await this.database.find('achievements', { isActive: true });
    } catch (error) {
      this.logger.error('Failed to get achievements', error);
      throw error;
    }
  }
}
```

#### 7. **Validation Layer**

```typescript
// CREATE: lib/validation/service-validation.ts
import { z } from 'zod';

export const AddPointsSchema = z.object({
  userId: z.string().min(1),
  amount: z.number().min(0),
  reason: z.string().min(1),
  source: z.enum(['achievement', 'game_completion', 'season_reward', 'purchase', 'bonus']),
});

export type AddPointsInput = z.infer<typeof AddPointsSchema>;

// USAGE:
static async addPoints(input: AddPointsInput): Promise<void> {
  const validatedInput = AddPointsSchema.parse(input);
  // ... rest of implementation
}
```

### Refactoring Priority

#### **High Priority**

1. **Standardize Error Handling** - Implement consistent error patterns
2. **Extract Constants** - Remove magic numbers and hardcoded values
3. **Break Down Large Methods** - Apply extract method pattern
4. **Standardize Service Patterns** - Choose class vs object vs function approach

#### **Medium Priority**

1. **Implement Query Builders** - Reduce query complexity
2. **Add Validation Layer** - Input validation for all service methods
3. **Dependency Injection** - Improve testability and maintainability
4. **Logging Standardization** - Consistent logging across services

#### **Low Priority**

1. **Event-Driven Architecture** - Decouple services with events
2. **Caching Layer** - Improve performance with strategic caching
3. **Metrics and Monitoring** - Add observability to services

## Conclusion

The service layer shows good architectural foundations but needs clean code improvements. The main issues are method complexity, inconsistent patterns, and lack of standardization. Implementing the recommendations above will significantly improve code maintainability, testability, and readability.

Key focus areas should be:

1. Breaking down complex methods
2. Standardizing error handling and patterns
3. Extracting constants and configuration
4. Adding proper validation

This will create a more robust and maintainable service layer that follows clean code principles.
