# Updated Payment System, Feature Management, Scoring and Resource Unlocking Analysis

## 1. Payment System Overview

### 1.1 Payment Methods

The system supports multiple payment methods:

- **Stripe integration** for recurring subscriptions and one-time purchases
- **Points system** as a virtual currency for in-app purchases
- **Subscription plans** with monthly/yearly options
- **Individual feature purchases** using points

**File Locations:**

- Stripe server configuration: `app/lib/stripe-server.ts`
- Stripe client configuration: `app/lib/stripe.ts`
- Stripe webhook handler: `app/api/stripe/webhook/route.ts`
- Stripe checkout session creation: `app/api/stripe/create-checkout-session/route.ts`
- Points purchase processing: `app/api/stripe/webhook/route.ts` (lines 40-49)

### 1.2 Supported Payment Types

- **Subscriptions**: Premium Monthly, Premium Yearly, Premium Plus Monthly, Premium Plus Yearly
- **Points Packages**: 100, 500, 1000, 2000 points packages
- **Individual Features**: Music purchases, special features
- **Premium Features**: Ad-free, practice mode, studio access, etc.

**File Locations:**

- Subscription plan definitions: `app/constants/access-control.ts` (lines 9-13)
- Subscription purchase API: `app/api/store/subscription/route.ts`
- Points purchase API: `app/api/stripe/create-checkout-session/route.ts` (lines 27-54)
- Individual music purchase: `app/api/store/purchase/route.ts`
- Premium feature purchase: `app/api/premium-features/purchase/route.ts`

### 1.3 Payment Flow

1. User selects a payment option (subscription or points)
2. Stripe checkout session is created via `/api/stripe/create-checkout-session`
3. Payment is processed through Stripe
4. Webhook handles payment confirmation (`checkout.session.completed`)
5. User account is updated with new subscription/features/points

**File Locations:**

- Frontend payment flow: `app/(pages)/(main)/store/subscription/client.tsx` (lines 126-169)
- Frontend points flow: `app/(pages)/(main)/store/points/client.tsx` (lines 137-173)
- Payment processing: `app/lib/services/store-service.ts`
- Subscription purchase: `app/lib/services/store-service.ts` (lines 280-380)
- Points purchase: `app/lib/services/store-service.ts` (lines 14-92)
- Webhook processing: `app/api/stripe/webhook/route.ts` (lines 35-76)

## 2. Feature Management System

### 2.1 Access Levels

- **FREE**: Basic access level with limited features
- **PREMIUM**: Enhanced access with additional features
- **PREMIUM_PLUS**: Full access to all features

**File Locations:**

- Access level definitions: `app/constants/access-control.ts` (lines 1-4)
- Access control hooks: `app/hooks/use-access-control.ts`
- Access control constants: `app/constants/access-control.ts` (lines 1-175)

### 2.2 Feature Categories

- **Studio Features**: Basic, Advanced, Creator Tools
- **Upload Features**: Basic, Unlimited, Priority
- **Music Access**: Library Basic, Library Full, Exclusive
- **Game Features**: Basic, Practice Mode, Replay System, Advanced Stats, Creator Mode
- **Community Features**: Basic, Comments, Creator Content
- **Points & Rewards**: Basic, Double Points, Bonus Points

**File Locations:**

- Feature access mapping: `app/constants/access-control.ts` (lines 19-54)
- Feature descriptions: `app/constants/access-control.ts` (lines 126-155)
- Feature access checks: `app/hooks/use-access-control.ts` (lines 30-35)
- Feature validation: `app/hooks/use-access-control.ts` (lines 49-54)

### 2.3 Subscription Feature Mapping

- **Premium Monthly/Yearly**: Advanced studio, unlimited uploads, full music library, premium songs, seasonal/weekly content, practice mode, replay system, advanced stats, comments, double points
- **Premium Plus Monthly/Yearly**: All premium features plus creator tools, priority uploads, exclusive music, exclusive songs, creator mode, creator content, bonus points

**File Locations:**

- Subscription feature mapping: `app/constants/access-control.ts` (lines 57-124)
- Subscription feature application: `app/lib/services/store-service.ts` (lines 384-426)
- Subscription status API: `app/api/user-points/route.ts` (lines 21-22)
- Subscription status service: `app/lib/services/store-service.ts` (lines 521-553)

## 3. Scoring Calculation Logic

### 3.1 Base Point Values

- **Perfect Hit**: 1000 points
- **Good Hit**: 600 points
- **OK Hit**: 300 points
- **Early Hit**: 150 points

**File Locations:**

- Scoring calculation: `app/lib/processing/game-processing/game-state.ts` (lines 423-442)
- Point value definitions: `app/lib/processing/game-processing/game-state.ts` (lines 392-395)

### 3.2 Multipliers Applied

- **Note Type Multiplier**: Bass (1.0x), Mid (1.1x), Treble (1.2x), Full (1.3x)
- **Combo Multiplier**: Increases every 3 consecutive hits (+20% per 3 hits)
- **Group Completion Bonus**: 50% bonus when completing a group
- **Special Mode Bonus**: 2x points when special mode is active
- **Out-of-Sequence Penalty**: 60% reduction in points and 30% combo reduction

**File Locations:**

- Note type multipliers: `app/lib/processing/game-processing/game-state.ts` (lines 454-457)
- Combo multipliers: `app/lib/processing/game-processing/game-state.ts` (lines 475-476)
- Group completion bonus: `app/lib/processing/game-processing/game-state.ts` (lines 478-479)
- Special mode bonus: `app/lib/processing/game-processing/game-state.ts` (lines 460-461)
- Out-of-sequence penalty: `app/lib/processing/game-processing/game-state.ts` (lines 441-442)

### 3.3 Accuracy Windows

- **Mobile Windows**: Perfect (195ms), Good (360ms), OK (660ms), Appear (1320ms)
- **Desktop Windows**: Perfect (400ms), Good (700ms), OK (900ms), Appear (1200ms)
- **Difficulty Adjustments**: Easy (larger windows), Medium (standard), Hard (smaller windows)

**File Locations:**

- Timing windows: `app/lib/processing/game-processing/game-state.ts` (lines 264-270)
- Mobile/desktop detection: `app/lib/processing/game-processing/game-state.ts` (lines 272-277)
- Difficulty adjustments: `app/lib/processing/game-processing/game-state.ts` (lines 38-42)

### 3.4 Special Mode Activation

- Progress builds based on hit quality (Perfect: +8%, Good: +4%, OK: +2%)
- 10 consecutive hits grant bonus progress (+5%)
- Reaches 100% to activate 10-second special mode (2x points)

**File Locations:**

- Special mode activation: `app/lib/processing/game-processing/game-state.ts` (lines 279-290)
- Progress calculation: `app/lib/processing/game-processing/game-state.ts` (lines 497-510)
- Consecutive hit tracking: `app/lib/processing/game-processing/game-state.ts` (lines 497-510)

## 4. Resource Unlocking Mechanisms

### 4.1 Points-Based Purchases

- **Feature Purchases**: Users can buy premium features using points
- **Music Purchases**: Individual songs can be purchased with points
- **Cost Management**: Each feature has a defined point cost

**File Locations:**

- Points purchase service: `app/lib/services/store-service.ts` (lines 14-92)
- Points purchase API: `app/api/premium-features/purchase/route.ts`
- Points management: `app/lib/services/user-service.ts` (addUserPoints function)
- Points retrieval: `app/api/user-points/route.ts`
- Points hook: `app/hooks/use-user-points.ts`

### 4.2 Subscription-Based Unlocking

- **Automatic Feature Granting**: Subscriptions automatically grant access to predefined sets of features
- **Duration Tracking**: Subscription expiry dates control ongoing access
- **Tier Benefits**: Higher tiers include all lower-tier benefits plus additional features

**File Locations:**

- Subscription feature handling: `app/lib/services/store-service.ts` (lines 384-426)
- Subscription status checking: `app/lib/services/store-service.ts` (lines 521-553)
- Subscription purchase: `app/lib/services/store-service.ts` (lines 280-380)
- Subscription webhook handling: `app/api/stripe/webhook/route.ts` (lines 55-76)

### 4.3 Database Operations

- **Transaction Processing**: MongoDB transactions ensure atomic updates of points and features
- **Purchase Logging**: All purchases are logged in the `purchases` collection
- **Feature Validation**: Checks prevent duplicate purchases and validate ownership

**File Locations:**

- Database transactions: `app/lib/services/store-service.ts` (lines 32-77)
- Purchase logging: `app/lib/services/store-service.ts` (lines 73-79)
- Feature validation: `app/lib/services/store-service.ts` (lines 39-43)
- Database connection: `app/lib/database/connection.ts`

## 5. Identified Issues and Recommendations

### 5.1 Potential Issues Found

#### A. Conditional Branch Duplication

- Multiple similar conditional blocks exist for handling special features in `store-service.ts` (switch statement in handleSpecialFeature function)
- Similar validation logic appears in multiple purchase functions
- Redundant user lookup operations could be consolidated

**File Locations:**

- Feature handling duplication: `app/lib/services/store-service.ts` (lines 174-228) - switch statement for special features
- Purchase validation duplication: `app/lib/services/store-service.ts` (lines 27-43, 284-306) - similar validation patterns in purchase functions
- User lookup duplication: `app/lib/services/store-service.ts` (lines 19-23, 286-290) - similar user retrieval patterns

#### B. Scoring Complexity

- Complex scoring logic with multiple conditionals in `game-state.ts`
- Several nested if-statements could be simplified with lookup tables
- Special mode and combo calculations are intertwined with base scoring

**File Locations:**

- Complex scoring logic: `app/lib/processing/game-processing/game-state.ts` (lines 420-480)
- Combo calculations: `app/lib/processing/game-processing/game-state.ts` (lines 475-477)
- Special mode integration: `app/lib/processing/game-processing/game-state.ts` (lines 458-461)

#### C. Data Consistency

- Separate collections for user data, points, and features may lead to inconsistency
- Race conditions possible when multiple simultaneous purchases occur
- Missing validation for expired subscriptions in some access checks

**File Locations:**

- User data collection: `app/lib/database/collections.ts` (getUsersCollection)
- Points collection: `app/lib/database/collections.ts` (getUserPointsCollection)
- Premium features collection: `app/lib/database/collections.ts` (getUserPremiumFeaturesCollection)
- Access validation: `app/hooks/use-access-control.ts`

#### D. Transaction Safety

- While transactions are used in purchase flows, some read operations happen outside transactions
- Possible race conditions between checking user state and processing purchase

**File Locations:**

- Transaction usage: `app/lib/services/store-service.ts` (lines 31-77)
- Read operations outside transactions: `app/lib/services/store-service.ts` (lines 19-23)

### 5.2 Recommended Improvements

#### A. Code Organization

```typescript
// Instead of multiple switch cases for special features:
// Create a feature handler registry pattern
interface FeatureHandler {
  validate: (user: User) => Promise<boolean>;
  apply: (user: User, db: any) => Promise<void>;
  revoke: (user: User, db: any) => Promise<void>;
}

const featureHandlers: Record<string, FeatureHandler> = {
  double_points: {
    /* implementation */
  },
  music_upload: {
    /* implementation */
  },
  // etc.
};
```

**Recommended File Locations:**

- Feature handler implementation: Create new file `app/lib/services/feature-handlers.ts`

#### B. Scoring Optimization

- Extract scoring calculations into separate pure functions
- Create lookup tables for multipliers instead of conditional logic
- Implement scoring strategies pattern for different game modes

**File Locations to Modify:**

- Current scoring logic: `app/lib/processing/game-processing/game-state.ts` (lines 420-480)
- Recommended new file: `app/lib/utils/scoring-calculations.ts`

#### C. Data Consistency

- Consolidate user data into a single document where possible
- Implement proper locking mechanisms for concurrent purchases
- Add subscription validation middleware to all protected routes

**File Locations:**

- User data consolidation: `app/lib/database/collections.ts`
- Purchase locking: `app/lib/services/store-service.ts`
- Middleware validation: Create new file `app/middleware/subscription-validation.ts`

#### D. Error Handling

- Implement comprehensive error logging for failed purchases
- Add retry mechanisms for transient failures
- Create audit trails for all financial transactions

**File Locations:**

- Error logging: `app/lib/services/store-service.ts`
- Audit trails: `app/lib/database/collections.ts` (add audit collection)

### 5.3 Security Considerations

- Validate all inputs on server-side (never trust client values)
- Implement rate limiting for purchase attempts
- Add fraud detection for unusual purchase patterns
- Secure all payment-related endpoints with proper authentication

**File Locations:**

- Server-side validation: `app/api/stripe/create-checkout-session/route.ts`
- Authentication: `app/api/auth/[...nextauth]/route.ts`
- Rate limiting: Would require new middleware file

### 5.4 Performance Optimizations

- Cache subscription status and premium features for frequent access
- Implement bulk operations for high-volume scoring calculations
- Add database indexes for frequently queried fields (userId, email)
- Consider read replicas for leaderboard queries

**File Locations:**

- Current caching: None implemented (would need to add)
- Database indexes: `app/lib/database/connection.ts`
- Leaderboard queries: `app/lib/services/game-result-service.ts`

## 6. Architecture Summary

The payment and feature system follows a service-oriented architecture with:

### Frontend Components

- Store UI: `app/(pages)/(main)/store/client.tsx`
- Subscription selection: `app/(pages)/(main)/store/subscription/client.tsx`
- Points management: `app/(pages)/(main)/store/points/client.tsx`
- Access control hooks: `app/hooks/use-access-control.ts`

### API Layer

- Purchase endpoints: `app/api/store/purchase/route.ts`
- Subscription endpoints: `app/api/store/subscription/route.ts`
- Points endpoints: `app/api/user-points/route.ts`
- Webhook endpoints: `app/api/stripe/webhook/route.ts`

### Service Layer

- Purchase processing: `app/lib/services/store-service.ts`
- User services: `app/lib/services/user-service.ts`
- Game result services: `app/lib/services/game-result-service.ts`

### Database Layer

- MongoDB with transactional integrity: `app/lib/database/connection.ts`
- Collections management: `app/lib/database/collections.ts`

### Payment Gateway

- Stripe integration: `app/lib/stripe-server.ts` and `app/lib/stripe.ts`

This architecture provides good separation of concerns but could benefit from additional caching layers and more robust error handling mechanisms.
