import {
  getCommunityGalleryMusicCollection,
  getMusicPurchaseTransactionsCollection,
  getUserPointsCollection,
} from '../database/collections';
import { UserService } from './user-service';

/**
 * Music Purchase Service
 * Handles all point transactions related to music purchases in the community gallery
 */

export interface PointDeductionResult {
  success: boolean;
  previousBalance: number;
  newBalance: number;
  pointsDeducted: number;
  error?: string;
}

export interface PointCreditResult {
  success: boolean;
  previousBalance: number;
  newBalance: number;
  pointsAdded: number;
  error?: string;
}

export interface PurchaseTransactionResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

/**
 * Deducts points from a user's account for a music purchase
 * Validates that user has sufficient points before deduction
 * Logs transaction in user's points history
 *
 * @param userId - The user ID making the purchase
 * @param pointsAmount - Number of points to deduct
 * @param musicTitle - Title of the music being purchased (for logging)
 * @returns PointDeductionResult with success status and balance information
 */
export async function deductPointsFromUser(
  userId: string,
  pointsAmount: number,
  musicTitle: string
): Promise<PointDeductionResult> {
  try {
    if (pointsAmount <= 0) {
      return {
        success: false,
        previousBalance: 0,
        newBalance: 0,
        pointsDeducted: 0,
        error: 'Points amount must be greater than 0',
      };
    }

    const userPointsCollection = await getUserPointsCollection();

    // Get current points
    const userPoints = await userPointsCollection.findOne({ userId });
    const currentPoints = userPoints?.totalPoints || 0;

    // Validate sufficient balance
    if (currentPoints < pointsAmount) {
      return {
        success: false,
        previousBalance: currentPoints,
        newBalance: currentPoints,
        pointsDeducted: 0,
        error: `Insufficient points. Required: ${pointsAmount}, Available: ${currentPoints}`,
      };
    }

    const newBalance = currentPoints - pointsAmount;

    // Deduct points and log transaction
    await userPointsCollection.updateOne(
      { userId },
      {
        $inc: { totalPoints: -pointsAmount },
        $push: {
          pointsHistory: {
            amount: -pointsAmount,
            reason: `Purchased music: ${musicTitle}`,
            source: 'purchase',
            createdAt: new Date(),
          },
        },
        $set: { updatedAt: new Date() },
      }
    );

    return {
      success: true,
      previousBalance: currentPoints,
      newBalance,
      pointsDeducted: pointsAmount,
    };
  } catch (error) {
    console.error('Error deducting points from user:', error);
    return {
      success: false,
      previousBalance: 0,
      newBalance: 0,
      pointsDeducted: 0,
      error: 'Failed to deduct points',
    };
  }
}

/**
 * Credits points to a creator's account when their music is purchased
 * Creates a new points record if creator doesn't have one
 * Logs transaction in creator's points history
 *
 * @param creatorEmail - Email of the music creator
 * @param pointsAmount - Number of points to credit
 * @param musicTitle - Title of the music being purchased (for logging)
 * @returns PointCreditResult with success status and balance information
 */
export async function creditPointsToCreator(
  creatorEmail: string,
  pointsAmount: number,
  musicTitle: string
): Promise<PointCreditResult> {
  try {
    if (pointsAmount <= 0) {
      return {
        success: false,
        previousBalance: 0,
        newBalance: 0,
        pointsAdded: 0,
        error: 'Points amount must be greater than 0',
      };
    }

    // Get creator's user ID
    const creatorUserId = await UserService.getUserIdByEmail(creatorEmail);

    if (!creatorUserId) {
      return {
        success: false,
        previousBalance: 0,
        newBalance: 0,
        pointsAdded: 0,
        error: `Creator not found: ${creatorEmail}`,
      };
    }

    const userPointsCollection = await getUserPointsCollection();

    // Get creator's current points
    const creatorPoints = await userPointsCollection.findOne({
      userId: creatorUserId,
    });
    const currentBalance = creatorPoints?.totalPoints || 0;
    const newBalance = currentBalance + pointsAmount;

    if (creatorPoints) {
      // Update existing points record
      await userPointsCollection.updateOne(
        { userId: creatorUserId },
        {
          $inc: { totalPoints: pointsAmount },
          $push: {
            pointsHistory: {
              amount: pointsAmount,
              reason: `Music sale: ${musicTitle}`,
              source: 'bonus',
              createdAt: new Date(),
            },
          },
          $set: { updatedAt: new Date() },
        }
      );
    } else {
      // Create new points record for creator
      await userPointsCollection.insertOne({
        userId: creatorUserId,
        totalPoints: pointsAmount,
        pointsHistory: [
          {
            amount: pointsAmount,
            reason: `Music sale: ${musicTitle}`,
            source: 'bonus',
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return {
      success: true,
      previousBalance: currentBalance,
      newBalance,
      pointsAdded: pointsAmount,
    };
  } catch (error) {
    console.error('Error crediting points to creator:', error);
    return {
      success: false,
      previousBalance: 0,
      newBalance: 0,
      pointsAdded: 0,
      error: 'Failed to credit points to creator',
    };
  }
}

/**
 * Creates a purchase transaction record for audit trail
 * Records all details of the music purchase including buyer, creator, and points
 * Updates community gallery music stats (total purchases and earnings)
 *
 * @param buyerId - User ID of the buyer
 * @param buyerEmail - Email of the buyer
 * @param musicId - ID of the music being purchased
 * @param creatorEmail - Email of the music creator
 * @param pointsAmount - Number of points spent
 * @returns PurchaseTransactionResult with transaction ID if successful
 */
export async function createPurchaseTransaction(
  buyerId: string,
  buyerEmail: string,
  musicId: string,
  creatorEmail: string,
  pointsAmount: number
): Promise<PurchaseTransactionResult> {
  try {
    const purchaseTransactionsCollection =
      await getMusicPurchaseTransactionsCollection();
    const communityGalleryCollection =
      await getCommunityGalleryMusicCollection();

    // Create purchase transaction record
    const result = await purchaseTransactionsCollection.insertOne({
      buyerId,
      buyerEmail,
      musicId,
      creatorEmail,
      pointsAmount,
      transactionType: 'purchase',
      purchasedAt: new Date(),
      createdAt: new Date(),
    });

    // Update community gallery music stats
    await communityGalleryCollection.updateOne(
      { musicId },
      {
        $inc: {
          totalPurchases: 1,
          totalEarnings: pointsAmount,
        },
        $set: { updatedAt: new Date() },
      }
    );

    return {
      success: true,
      transactionId: result.insertedId.toString(),
    };
  } catch (error) {
    console.error('Error creating purchase transaction:', error);
    return {
      success: false,
      error: 'Failed to create purchase transaction',
    };
  }
}

/**
 * Validates that a point price is within acceptable range
 * Used for publication requests and music pricing
 *
 * @param pointPrice - The point price to validate
 * @returns true if valid, false otherwise
 */
export function validatePointPrice(pointPrice: number): boolean {
  return pointPrice >= 0 && pointPrice <= 100 && Number.isInteger(pointPrice);
}

/**
 * Gets the current point balance for a user
 * Returns 0 if user has no points record
 *
 * @param userId - The user ID to check
 * @returns Current point balance
 */
export async function getUserPointBalance(userId: string): Promise<number> {
  try {
    const userPointsCollection = await getUserPointsCollection();
    const userPoints = await userPointsCollection.findOne({ userId });
    return userPoints?.totalPoints || 0;
  } catch (error) {
    console.error('Error getting user point balance:', error);
    return 0;
  }
}

/**
 * Gets the total earnings for a creator from music sales
 * Sums up all bonus points from music sales in their history
 *
 * @param creatorEmail - Email of the creator
 * @returns Total earnings from music sales
 */
export async function getCreatorEarnings(
  creatorEmail: string
): Promise<number> {
  try {
    const creatorUserId = await UserService.getUserIdByEmail(creatorEmail);

    if (!creatorUserId) {
      return 0;
    }

    const userPointsCollection = await getUserPointsCollection();
    const creatorPoints = await userPointsCollection.findOne({
      userId: creatorUserId,
    });

    if (!creatorPoints || !creatorPoints.pointsHistory) {
      return 0;
    }

    // Sum all bonus points from music sales
    return creatorPoints.pointsHistory
      .filter(
        entry =>
          entry.source === 'bonus' && entry.reason.startsWith('Music sale:')
      )
      .reduce((total, entry) => total + entry.amount, 0);
  } catch (error) {
    console.error('Error getting creator earnings:', error);
    return 0;
  }
}
