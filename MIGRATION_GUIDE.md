# API Refactoring Migration Guide

## Overview

This guide documents the refactoring changes made to the Rhythm Game API to improve code quality, maintainability, and consistency following clean code principles.

## Changes Implemented

### 1. ✅ Error Handling Standardization

#### New Error Classes

Created standardized error classes in `@/lib/errors/service-error.ts`:

```typescript
- ServiceError - Base error class for all service errors
- ValidationError - For input validation failures
- NotFoundError - For resource not found errors
- UnauthorizedError - For authentication/authorization failures
- InsufficientPointsError - For point-based purchase failures
```

#### Error Handler Utility

Created `@/lib/utils/error-handler.ts` for consistent error logging and handling.

### 2. ✅ API Response Standardization

#### New Response Types

Created standardized response format in `@/lib/types/api-response.ts`:

```typescript
interface ApiResponse<T> {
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

#### Helper Functions

- `createSuccessResponse<T>(data, meta?)` - Create success responses
- `createErrorResponse(code, message, details?)` - Create error responses
- `createPaginationMeta(page, limit, total)` - Create pagination metadata

### 3. ✅ Constants Extraction

Created constant files to eliminate magic numbers:

#### `@/lib/constants/achievements.ts`

```typescript
ACHIEVEMENT_CONSTANTS = {
  ACCURACY_THRESHOLD: 80,
  CONSECUTIVE_WIN_BONUS: 10,
  POINT_MULTIPLIER: 0.001,
  ...
}
```

#### `@/lib/constants/daily-challenges.ts`

```typescript
DAILY_CHALLENGE_TEMPLATES = {
  SCORE: { titles: [...], targets: [...], rewards: [...] },
  ACCURACY: { titles: [...], targets: [...], rewards: [...] },
  ...
}
```

#### `@/lib/constants/game.ts`

```typescript
GAME_CONSTANTS = {
  POINTS_PER_SCORE: 1000,
  DEFAULT_PAGE_SIZE: 10,
  LEADERBOARD_DEFAULT_LIMIT: 10,
  ...
}
```

### 4. ✅ Query Builders

Created query builder classes in `@/lib/utils/query-builder.ts`:

- `MusicQueryBuilder` - Build complex music queries
- `LeaderboardQueryBuilder` - Build leaderboard queries
- `AchievementQueryBuilder` - Build achievement queries

**Usage Example:**

```typescript
const { query, sort } = MusicQueryBuilder.create()
  .excludePremium(true)
  .byPeriod('weekly')
  .build();
```

### 5. ✅ Refactored API Routes

#### `/api/musics`

**Before:**

```typescript
return NextResponse.json(musics);
// Error: { error: 'Erro interno do servidor' }
```

**After:**

```typescript
return NextResponse.json(createSuccessResponse(musics));
// Error: createErrorResponse('INTERNAL_ERROR', 'Failed to fetch music catalog')
```

#### `/api/leaderboard`

**Before:**

```typescript
return NextResponse.json(leaderboard);
// No pagination metadata
```

**After:**

```typescript
const paginationMeta = createPaginationMeta(page, limit, total);
return NextResponse.json(
  createSuccessResponse(leaderboard, { pagination: paginationMeta })
);
```

#### `/api/game-results`

**Before:**

```typescript
Math.floor(savedResult.score / 1000); // Magic number
limit: parseInt(searchParams.get('limit') || '5'); // Hardcoded
```

**After:**

```typescript
Math.floor(savedResult.score / GAME_CONSTANTS.POINTS_PER_SCORE);
limit: parseInt(
  searchParams.get('limit') || String(GAME_CONSTANTS.DEFAULT_PAGE_SIZE)
);
```

## Migration Steps for Remaining Routes

### Step 1: Update Imports

Add these imports to your route files:

```typescript
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginationMeta,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { GAME_CONSTANTS } from '@/lib/constants/game';
```

### Step 2: Replace Success Responses

**Before:**

```typescript
return NextResponse.json(data);
```

**After:**

```typescript
return NextResponse.json(createSuccessResponse(data));
```

### Step 3: Replace Error Responses

**Before:**

```typescript
return NextResponse.json({ error: 'Error message' }, { status: 500 });
```

**After:**

```typescript
return NextResponse.json(createErrorResponse('ERROR_CODE', 'Error message'), {
  status: 500,
});
```

### Step 4: Add Pagination Metadata

For paginated endpoints:

```typescript
const paginationMeta = createPaginationMeta(page, limit, total);
return NextResponse.json(
  createSuccessResponse(data, { pagination: paginationMeta })
);
```

### Step 5: Replace Magic Numbers

**Before:**

```typescript
const limit = parseInt(searchParams.get('limit') || '10');
if (accuracy >= 80) { ... }
```

**After:**

```typescript
const limit = parseInt(searchParams.get('limit') || String(GAME_CONSTANTS.DEFAULT_PAGE_SIZE));
if (accuracy >= ACHIEVEMENT_CONSTANTS.ACCURACY_THRESHOLD) { ... }
```

### Step 6: Update Error Handling

**Before:**

```typescript
catch (error) {
  console.error('Error:', error);
  return NextResponse.json({ error: 'Error' }, { status: 500 });
}
```

**After:**

```typescript
catch (error) {
  handleServiceError(error, 'GET /api/endpoint');
  return NextResponse.json(
    createErrorResponse('INTERNAL_ERROR', 'Failed to process request'),
    { status: 500 }
  );
}
```

## Next Steps (Not Yet Implemented)

### High Priority

1. **Refactor Services** - Apply query builders to service layer
2. **Add Input Validation** - Implement Zod schemas for request validation
3. **Standardize Service Patterns** - Choose consistent class/object/function approach
4. **Break Down Large Methods** - Apply extract method pattern to complex functions

### Medium Priority

1. **Add Middleware** - Create authentication and validation middleware
2. **Implement Rate Limiting** - Add rate limiting to protect endpoints
3. **Add Request Logging** - Structured logging for all requests
4. **Create Health Checks** - Add `/api/health` endpoint

### Low Priority

1. **API Versioning** - Implement `/api/v1/` prefix
2. **OpenAPI Documentation** - Generate Swagger/OpenAPI specs
3. **Caching Layer** - Add Redis caching for frequently accessed data
4. **Metrics & Monitoring** - Add performance metrics

## Breaking Changes

### Response Format

**⚠️ BREAKING:** All API responses now follow the standardized format:

**Success Response:**

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2025-12-30T13:00:00.000Z",
    "pagination": { ... }
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }
  },
  "meta": {
    "timestamp": "2025-12-30T13:00:00.000Z"
  }
}
```

### Frontend Migration Required

Frontend code needs to be updated to handle the new response format:

**Before:**

```typescript
const musics = await response.json();
```

**After:**

```typescript
const { success, data, error } = await response.json();
if (success) {
  const musics = data;
} else {
  console.error(error.message);
}
```

## Testing Checklist

- [ ] Test all refactored endpoints with Postman/Insomnia
- [ ] Verify pagination metadata is correct
- [ ] Verify error responses follow new format
- [ ] Update frontend to handle new response format
- [ ] Test authentication flows
- [ ] Verify constants are used correctly
- [ ] Check error logging in console

## Files Created

```
app/lib/
├── constants/
│   ├── achievements.ts
│   ├── daily-challenges.ts
│   └── game.ts
├── errors/
│   └── service-error.ts
├── types/
│   └── api-response.ts
└── utils/
    ├── error-handler.ts
    └── query-builder.ts
```

## Files Modified

```
app/api/
├── musics/route.ts
├── leaderboard/route.ts
└── game-results/route.ts
```

## Rollback Plan

If issues arise, you can rollback by:

1. Reverting the modified route files
2. Keeping the new utility files (they don't break existing code)
3. Gradually migrating routes one at a time

## Support

For questions or issues with the migration:

1. Check the `API_DOCUMENTATION.md` for detailed analysis
2. Review the refactored routes as examples
3. Test changes in development environment first

## Summary

This refactoring improves:

- ✅ **Consistency** - Standardized responses and error handling
- ✅ **Maintainability** - Constants and query builders reduce duplication
- ✅ **Debugging** - Better error messages and logging
- ✅ **Type Safety** - Stronger TypeScript typing
- ✅ **Clean Code** - Follows SOLID principles and best practices

The changes are backward compatible at the service layer but require frontend updates to handle the new response format.
