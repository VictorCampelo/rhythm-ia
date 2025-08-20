# Authentication Setup

This project now includes social login with NextAuth.js and MongoDB integration for saving game results.

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

MONGODB_URI=mongodb://localhost:27017/rhythm-game

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

## Setting up OAuth Providers

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Set authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret to your `.env.local`

### GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Set Homepage URL: `http://localhost:3000`
4. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
5. Copy Client ID and Client Secret to your `.env.local`

## MongoDB Setup

1. Install MongoDB locally or use MongoDB Atlas
2. Create a database named `rhythm-game`
3. The collections will be created automatically by NextAuth

## Features

- **Social Login**: Google and GitHub authentication
- **Game Results**: Save and retrieve game history
- **User Profiles**: View personal statistics and history
- **Leaderboard**: Global leaderboard system
- **Clean Architecture**: Separated concerns with services and types

## API Endpoints

- `POST /api/game-results` - Save game result
- `GET /api/game-results` - Get user game history
- `GET /api/leaderboard` - Get global leaderboard

## Usage

1. Users can sign in using Google or GitHub
2. Game results are automatically saved when authenticated
3. View personal history and statistics on the profile page
4. Compare scores on the global leaderboard

## File Structure

```
lib/
├── database/
│   ├── mongodb.ts          # MongoDB connection
│   └── collections.ts      # Collection helpers
├── services/
│   ├── auth-service.ts     # User management
│   └── game-result-service.ts # Game results
└── types/
    └── auth.ts             # Type definitions

components/auth/
├── AuthProvider.tsx        # NextAuth provider
├── LoginButton.tsx         # Login/logout button
└── GameHistory.tsx         # Game history component

app/api/
├── auth/[...nextauth]/     # NextAuth API routes
├── game-results/           # Game results API
└── leaderboard/            # Leaderboard API
```
