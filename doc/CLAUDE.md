# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

**Development:**

```bash
yarn dev          # Start development server (http://localhost:3000)
yarn build        # Production build
yarn preprocess   # Run audio preprocessing pipeline
```

**Testing and Quality:**

```bash
yarn lint         # Run ESLint
yarn typecheck    # Run TypeScript compiler check
```

## Architecture Overview

This is a full-stack rhythm game called "Rhyffy" built with Next.js 15 App Router, MongoDB, and NextAuth.js. The application features real-time audio processing, social gameplay features, achievement systems, and a premium store.

### Tech Stack

- **Frontend**: Next.js 15 + React 19 + TypeScript + Tailwind CSS
- **Backend**: Next.js API routes + MongoDB (native driver)
- **Authentication**: NextAuth.js with Google/GitHub OAuth
- **Audio**: Web Audio API + FFT.js for rhythm detection
- **UI**: Radix UI components + Custom design system
- **3D Graphics**: Three.js + React Three Fiber

### Core Architecture Patterns

**Service Layer Pattern**: Business logic is separated into services in `/app/lib/services/`:

- `MusicService` - Song library management and user statistics
- `GameResultService` - Game sessions, leaderboards, community features
- `UserService` - User management and authentication
- `AchievementService` - Achievement unlock logic
- `StoreService` - Premium features and point-based economy

**Database Collections**: MongoDB collections are accessed through helpers in `/app/lib/database/collections.ts`:

- `users` - User profiles (email as primary key for relations)
- `gameResults` - Individual game session results
- `musics` - Song library with metadata and difficulty data
- `userStats` - Aggregated player statistics
- `achievements` + `userAchievements` - Achievement system
- Premium system collections for store functionality

## Game Architecture

### Audio Processing Pipeline

1. **Upload**: Supports MP3, WAV, OGG, M4A, WebM (max 25MB)
2. **Analysis**: FFT-based onset detection for rhythm patterns
3. **Preprocessing**: Separate Node.js app in `/preprocessor/` generates difficulty levels
4. **Storage**: Note data stored as JSON with timing/position/grouping info

### Gameplay System

- **Timing Windows**: Perfect/Good/OK/Miss hit detection
- **Scoring**: Accuracy-based with combo multipliers
- **Ranking**: S+ to E tiers (S+ = 100% accuracy + >100k score)
- **Real-time**: Canvas rendering with 60fps target, Web Audio sync

### User Progression

- **Points System**: Earned from gameplay, used for premium features
- **Achievements**: Multi-type achievement system with unlock requirements
- **Daily Challenges**: Generated challenges with completion tracking
- **Seasons**: Themed content with time-limited music releases
- **Mastery**: Per-song mastery tracking with difficulty-based progression

## API Structure

**Key Endpoints:**

- `/api/auth/[...nextauth]` - OAuth authentication
- `/api/game-results` - Game session CRUD
- `/api/leaderboard/[songId]` - Per-song leaderboards
- `/api/musics` - Music library with user stats integration
- `/api/store/*` - Premium store functionality
- `/api/users/[userId]/*` - User-specific data endpoints
- `/api/seed-*` - Development data seeding

**Data Flow**: User email is used as foreign key across collections for user-related queries.

## Database Schema Patterns

**User Relations**: Email-based foreign keys instead of ObjectIds for simpler queries
**Aggregated Stats**: Pre-computed statistics in `userStats` for performance
**Social Features**: Separate collections for likes/comments with user interaction tracking
**Premium System**: Feature-based permissions with point costs and unlock tracking

## Authentication Flow

NextAuth.js handles OAuth with automatic user creation. JWT tokens store user identification for database lookups. User data is automatically synced to MongoDB on sign-in.

## Development Setup

**Required Environment Variables:**

```env
MONGODB_URI=mongodb://localhost:27017/rhyffy
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret
GOOGLE_CLIENT_ID=oauth-client-id
GOOGLE_CLIENT_SECRET=oauth-secret
GITHUB_CLIENT_ID=oauth-client-id
GITHUB_CLIENT_SECRET=oauth-secret
```

**External Dependencies:**

- MongoDB instance running locally or remotely
- OAuth applications configured for Google/GitHub
- R2 cloud storage for music assets (Cloudflare R2)

## Design System

Custom design tokens extend Tailwind CSS with:

- Responsive spacing scale (xs-4xl)
- Typography system with touch-friendly targets
- Color system with semantic naming
- Animation utilities for game feedback

**Key Design Patterns:**

- Touch-friendly button sizes (min 44px)
- Consistent spacing using design tokens
- Radix UI primitives for accessibility
- Dark/light theme support via next-themes

## Performance Considerations

- **Audio Processing**: Chunked processing for large files
- **Gameplay**: Frame-rate limiting for consistent 60fps
- **Database**: Aggregation pipelines for complex queries
- **UI**: Performance mode for lower-end devices

## File Upload and Processing

Audio files are processed through a separate preprocessing pipeline that generates note timing data. The main application handles real-time audio analysis during gameplay for hit detection and scoring.
