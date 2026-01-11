# Design Document: Community Music Gallery

## Overview

The Community Music Gallery is a marketplace system that enables users to discover, preview, and collect music from a curated community gallery. The system supports a publication workflow where users can request to publish their music, admins can approve/reject requests with optional price adjustments, and creators earn points when their music is purchased.

## Architecture

### High-Level Flow

```
User Uploads Music → Admin Converts to Community Gallery
                  ↓
            Community Gallery Tab
                  ↓
        User Previews & Adds to Collection
                  ↓
        User Requests Publication (from Collection)
                  ↓
        Admin Reviews & Approves/Rejects
                  ↓
        Music Published with Point Price
                  ↓
        Other Users Purchase → Creator Earns Points
```

### System Components

1. **Community Gallery Tab** - New tab in songs section displaying converted music
2. **Music Preview Dialog** - Modal for listening before adding to collection
3. **Collection Management** - User's personal library with publication request feature
4. **Publication Request System** - Form for users to request music publication
5. **Admin Curation Interface** - Enhanced admin panel for reviewing publication requests
6. **Point Transaction System** - Handles point deductions and creator earnings
7. **Database Schema Extensions** - New collections for gallery metadata and transactions

## Components and Interfaces

### Frontend Components

#### CommunityGalleryTab.tsx

- Displays all community gallery music in card grid
- Shows music title, artist, cover image, point price
- Indicates if music is already in user's collection
- Handles "Add to Collection" action
- Integrates with music preview dialog

#### MusicPreviewDialog.tsx

- Modal dialog with audio player
- Play/pause controls, progress bar, volume control
- Displays current time and total duration
- Handles playback state management
- Closes and stops playback on dismiss

#### CollectionTab.tsx (Enhanced)

- Lists all music user has added from community gallery
- Shows "Request Publication" button for each track
- Displays total collection count
- Allows music removal from collection
- Integrates with publication request form

#### PublicationRequestForm.tsx

- Modal form for requesting music publication
- Fields: description (how music was generated), additional info, point price (0-100)
- Validates point price maximum
- Submits request to backend
- Shows success/error feedback

#### AdminPublicationReviewPanel.tsx (Enhanced)

- Lists pending publication requests
- Shows request details: description, metadata, requested price
- Approve/Reject buttons
- Optional price adjustment field
- Notification system for user feedback

### Backend API Routes

#### POST /api/community-gallery/add-to-collection

- Adds music to user's collection
- Handles free music (immediate add)
- Handles paid music (deduct points, add to collection)
- Validates user has sufficient points
- Returns error if insufficient points

#### POST /api/community-gallery/remove-from-collection

- Removes music from user's collection
- Deletes user-music relationship record

#### POST /api/community-gallery/request-publication

- Creates publication request record
- Validates point price (0-100 max)
- Stores description and metadata
- Notifies admins
- Returns request confirmation

#### POST /api/admin/approve-publication

- Approves publication request
- Moves music to community gallery
- Sets point price (uses user's or admin's override)
- Updates music status to "published"
- Notifies user of approval

#### POST /api/admin/reject-publication

- Rejects publication request
- Keeps music in user's collection
- Notifies user with rejection reason
- Deletes publication request record

#### GET /api/community-gallery/music

- Returns all published community gallery music
- Includes point prices and creator info
- Filters by user's collection status

#### GET /api/community-gallery/user-collection

- Returns user's collected music
- Includes metadata for each track

## Data Models

### New Collections

#### CommunityGalleryMusic

```typescript
{
  _id: ObjectId
  musicId: string (reference to Music collection)
  title: string
  artist: string
  creatorEmail: string
  pointPrice: number (0-100)
  publishedAt: Date
  publishedBy: string (admin email)
  totalPurchases: number
  totalEarnings: number
  status: 'published' | 'archived'
  createdAt: Date
  updatedAt: Date
}
```

#### UserMusicCollection

```typescript
{
  _id: ObjectId;
  userId: string;
  musicId: string;
  addedAt: Date;
  source: 'free' | 'purchased';
  createdAt: Date;
}
```

#### PublicationRequest

```typescript
{
  _id: ObjectId
  userId: string
  userEmail: string
  musicId: string
  title: string
  artist: string
  description: string (how music was generated)
  additionalInfo: string
  requestedPointPrice: number (0-100)
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
  approvedBy?: string (admin email)
  approvedPointPrice?: number (if different from requested)
  requestedAt: Date
  reviewedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

#### MusicPurchaseTransaction

```typescript
{
  _id: ObjectId;
  buyerId: string;
  buyerEmail: string;
  musicId: string;
  creatorEmail: string;
  pointsAmount: number;
  transactionType: 'purchase';
  purchasedAt: Date;
  createdAt: Date;
}
```

### Extended Collections

#### Music (Extended)

- Add `communityGalleryId` (reference to CommunityGalleryMusic)
- Add `isInCommunityGallery` boolean flag
- Add `pointPrice` number (for gallery music)
- Add `creatorEmail` string (for gallery music)

#### UserPoints (Extended)

- Existing structure supports tracking earnings from music sales
- Point transactions already tracked in `pointsHistory`

## Error Handling

### Collection Addition Errors

- Insufficient points: Return 400 with "INSUFFICIENT_POINTS" error
- Music not found: Return 404 with "MUSIC_NOT_FOUND" error
- Already in collection: Return 409 with "ALREADY_IN_COLLECTION" error
- Database error: Return 500 with generic error message

### Publication Request Errors

- Invalid point price (>100): Return 400 with "INVALID_PRICE" error
- Missing required fields: Return 400 with "MISSING_FIELDS" error
- Music not found: Return 404 with "MUSIC_NOT_FOUND" error
- Duplicate request: Return 409 with "DUPLICATE_REQUEST" error

### Admin Approval Errors

- Request not found: Return 404 with "REQUEST_NOT_FOUND" error
- Invalid status transition: Return 400 with "INVALID_STATUS" error
- Insufficient permissions: Return 403 with "INSUFFICIENT_PERMISSIONS" error

## Testing Strategy

### Unit Tests

- Point price validation (0-100 range)
- Collection addition logic (free vs paid)
- Publication request creation
- Point transaction calculations

### Integration Tests

- End-to-end collection addition workflow
- Publication request approval workflow
- Point deduction and creator earnings
- User collection retrieval

### UI Tests

- Community gallery tab rendering
- Music preview dialog playback controls
- Publication request form validation
- Admin review panel interactions

## UI/UX Considerations

### Community Gallery Tab

- Grid layout with music cards
- Visual indicator for already-collected music
- "Add to Collection" button with point price display
- Loading states and error messages

### Music Preview Dialog

- Centered modal with audio player
- Responsive design for mobile/desktop
- Keyboard shortcuts (spacebar for play/pause)
- Auto-close on background click

### Publication Request Form

- Clear field labels and descriptions
- Real-time point price validation
- Character count for description field
- Success confirmation with request ID

### Admin Review Panel

- Table view of pending requests
- Sortable by date, creator, price
- Inline approve/reject with reason field
- Bulk actions for multiple requests

## Security Considerations

- Validate point prices on backend (0-100 max)
- Verify user has sufficient points before deduction
- Ensure only admins can approve/reject requests
- Log all point transactions for audit trail
- Prevent duplicate collection additions
- Validate user ownership of music before publication request
