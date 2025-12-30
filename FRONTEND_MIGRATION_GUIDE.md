# Frontend Migration Guide - API Response Pattern

## Overview

This guide documents the migration of frontend components to handle the new standardized API response format.

## New API Response Format

### Success Response

```typescript
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2025-12-30T13:00:00.000Z",
    "pagination": { ... } // For paginated endpoints
  }
}
```

### Error Response

```typescript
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

## Migration Pattern

### Before (Old Pattern)

```typescript
const response = await fetch('/api/endpoint');
if (response.ok) {
  const data = await response.json();
  setItems(data);
}
```

### After (New Pattern)

```typescript
const response = await fetch('/api/endpoint');
if (response.ok) {
  const { success, data } = await response.json();
  if (success && data) {
    setItems(data);
  }
}
```

### Error Handling

```typescript
// Before
const error = await response.json();
alert(error.error || 'Error message');

// After
const error = await response.json();
alert(error.error?.message || error.error || 'Error message');
```

## Files Already Migrated ✅

### Community Components

- `app/(pages)/(main)/community/client.tsx`
  - Comments fetching
  - Like toggling
  - Community stats
  - Feed data fetching
- `app/(pages)/(main)/community/components/CommentsSection.tsx`

### Leaderboards

- `app/(pages)/(main)/leaderboards/client.tsx`
  - Music fetching
  - Leaderboard data fetching

### Results

- `app/(pages)/(main)/results/client.tsx`
  - Achievements fetching
  - Game result fetching

### Store

- `app/(pages)/(main)/store/subscription/client.tsx`
  - Subscription plans fetching
  - User points fetching
  - Stripe checkout session creation

## Files Still Needing Migration ⚠️

Based on the search results, these files still need migration:

### Store Components

- `app/(pages)/(main)/store/points/client.tsx`
- `app/(pages)/(main)/store/client.tsx`
- `app/(pages)/(main)/store/exclusive-music/client.tsx`

### Profile Components

- `app/(pages)/(main)/profile/page.tsx`
- `app/(pages)/(main)/profile/[userId]/client.tsx`
- `app/(pages)/(main)/profile/components/SubscriptionProfileCard.tsx`

### Game Pages

- `app/(pages)/game/page.tsx`
- `app/(pages)/songs/[songId]/results/client.tsx`
- `app/(pages)/songs/[songId]/results/components/MusicMasteryDisplay.tsx`

### Season Pages

- `app/(pages)/(main)/seasons/[seasonId]/page.tsx`

## Quick Migration Template

### For Simple Data Fetching

```typescript
// Replace this:
const data = await response.json();
setData(data);

// With this:
const { success, data } = await response.json();
if (success && data) {
  setData(data);
}
```

### For Paginated Data

```typescript
// Replace this:
const data = await response.json();
setData(data.leaderboard || []);
setTotalPages(data.totalPages || 1);

// With this:
const { success, data, meta } = await response.json();
if (success && data) {
  setData(Array.isArray(data) ? data : []);
  setTotalPages(meta?.pagination?.totalPages || 1);
}
```

### For Error Handling

```typescript
// Replace this:
const error = await response.json();
alert(error.error || 'Error message');

// With this:
const error = await response.json();
alert(error.error?.message || error.error || 'Error message');
```

### For Nested Data Access

```typescript
// Replace this:
const data = await response.json();
setUserPoints(data);
setHasSubscription(data.hasActiveSubscription);

// With this:
const { success, data } = await response.json();
if (success && data) {
  setUserPoints(data);
  setHasSubscription(data.hasActiveSubscription);
}
```

## Common Patterns Found

### 1. Direct Array Assignment

```typescript
// Before
const data = await response.json();
if (Array.isArray(data)) {
  setItems(data);
}

// After
const { success, data } = await response.json();
if (success && Array.isArray(data)) {
  setItems(data);
}
```

### 2. Property Access

```typescript
// Before
const data = await response.json();
setLeaderboard(data.leaderboard || []);

// After
const { success, data } = await response.json();
if (success && data) {
  setLeaderboard(data.leaderboard || []);
}
```

### 3. Multiple Properties

```typescript
// Before
const data = await response.json();
setUserPoints(data);
setPremiumFeatures(data.premiumFeatures);

// After
const { success, data } = await response.json();
if (success && data) {
  setUserPoints(data);
  setPremiumFeatures(data.premiumFeatures);
}
```

## Testing Checklist

After migrating each file:

- [ ] Component loads without errors
- [ ] Data displays correctly
- [ ] Error messages show properly
- [ ] Pagination works (if applicable)
- [ ] Loading states work correctly
- [ ] Console shows no API-related errors

## Batch Migration Tips

1. **Search and Replace Pattern**: Use your IDE's search to find `await response.json()` patterns
2. **Test Incrementally**: Migrate one file at a time and test
3. **Check Error Handling**: Ensure error messages still display correctly
4. **Verify Data Flow**: Make sure data reaches the components as expected

## Breaking Changes Summary

- All API responses now wrapped in `{ success, data, meta }` object
- Error messages moved to `error.message` property
- Pagination metadata moved to `meta.pagination`
- Timestamp added to all responses in `meta.timestamp`

## Support

For questions or issues during migration:

1. Check this guide for common patterns
2. Review already migrated files as examples
3. Test in development environment before deploying
4. Check browser console for API response structure

## Priority Order

Migrate in this order for minimal impact:

1. **High Priority**: Store and payment-related components
2. **Medium Priority**: Profile and user data components
3. **Low Priority**: Game results and seasonal components

This ensures critical user flows (payments, profiles) work correctly first.
