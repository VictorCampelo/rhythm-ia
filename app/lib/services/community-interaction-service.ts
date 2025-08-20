import {
  getGameResultLikesCollection,
  getGameResultCommentsCollection,
  getUsersCollection,
} from '../database/collections';
import { GameResultLike, GameResultComment } from '../types/collections';
import { ContentModerationService } from './content-moderation-service';

export class CommunityInteractionService {
  // Like functionality
  static async toggleLike(
    resultId: string,
    userId: string
  ): Promise<{
    isLiked: boolean;
    totalLikes: number;
  }> {
    const likesCollection = await getGameResultLikesCollection();

    const existingLike = await likesCollection.findOne({ resultId, userId });

    if (existingLike) {
      // Unlike
      await likesCollection.deleteOne({ id: existingLike.id });
      const totalLikes = await likesCollection.countDocuments({ resultId });
      return { isLiked: false, totalLikes };
    } else {
      // Like
      const newLike: GameResultLike = {
        id: `like-${userId}-${resultId}-${Date.now()}`,
        resultId,
        userId,
        createdAt: new Date(),
      };

      await likesCollection.insertOne(newLike);
      const totalLikes = await likesCollection.countDocuments({ resultId });
      return { isLiked: true, totalLikes };
    }
  }

  static async getLikesForResult(resultId: string): Promise<number> {
    const likesCollection = await getGameResultLikesCollection();
    return await likesCollection.countDocuments({ resultId });
  }

  static async isResultLikedByUser(
    resultId: string,
    userId: string
  ): Promise<boolean> {
    const likesCollection = await getGameResultLikesCollection();
    const like = await likesCollection.findOne({ resultId, userId });
    return !!like;
  }

  static async getLikesForMultipleResults(
    resultIds: string[],
    userId?: string
  ): Promise<{
    [resultId: string]: { count: number; isLiked: boolean };
  }> {
    const likesCollection = await getGameResultLikesCollection();

    // Get all likes for these results
    const allLikes = await likesCollection
      .find({
        resultId: { $in: resultIds },
      })
      .toArray();

    // Group by resultId
    const likesMap: {
      [resultId: string]: { count: number; isLiked: boolean };
    } = {};

    resultIds.forEach(resultId => {
      const resultLikes = allLikes.filter(like => like.resultId === resultId);
      likesMap[resultId] = {
        count: resultLikes.length,
        isLiked: userId
          ? resultLikes.some(like => like.userId === userId)
          : false,
      };
    });

    return likesMap;
  }

  // Comment functionality
  static async addComment(
    resultId: string,
    userId: string,
    content: string
  ): Promise<{
    success: boolean;
    comment?: GameResultComment;
    error?: string;
  }> {
    // Moderate content
    const moderation = await ContentModerationService.moderateContent(content);

    if (!moderation.isAllowed) {
      return {
        success: false,
        error: moderation.reason || 'Comentário não permitido',
      };
    }

    const commentsCollection = await getGameResultCommentsCollection();
    const sanitizedContent = ContentModerationService.sanitizeContent(content);

    const newComment: GameResultComment = {
      id: `comment-${userId}-${resultId}-${Date.now()}`,
      resultId,
      userId,
      content: sanitizedContent,
      isModerated: moderation.action === 'flag',
      moderationReason:
        moderation.action === 'flag' ? moderation.reason : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await commentsCollection.insertOne(newComment);

    // Get user info for the response
    const usersCollection = await getUsersCollection();
    const user = await usersCollection.findOne({ id: userId });

    return {
      success: true,
      comment: {
        ...newComment,
        user: user
          ? {
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
              provider: user.provider,
              createdAt: user.createdAt,
              updatedAt: user.updatedAt,
            }
          : undefined,
      },
    };
  }

  static async getCommentsForResult(
    resultId: string,
    limit = 10,
    page = 1
  ): Promise<{ comments: GameResultComment[]; total: number }> {
    const commentsCollection = await getGameResultCommentsCollection();

    const comments = await commentsCollection
      .aggregate<GameResultComment>([
        { $match: { resultId, isModerated: { $ne: true } } },
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: 'id',
            as: 'user',
          },
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            id: 1,
            resultId: 1,
            userId: 1,
            content: 1,
            isModerated: 1,
            moderationReason: 1,
            createdAt: 1,
            updatedAt: 1,
            user: {
              id: '$user.id',
              name: '$user.name',
              image: '$user.image',
            },
          },
        },
      ])
      .toArray();

    const total = await commentsCollection.countDocuments({
      resultId,
      isModerated: { $ne: true },
    });

    return { comments, total };
  }

  static async getCommentsCountForResult(resultId: string): Promise<number> {
    const commentsCollection = await getGameResultCommentsCollection();
    return await commentsCollection.countDocuments({
      resultId,
      isModerated: { $ne: true },
    });
  }

  static async getCommentsCountForMultipleResults(
    resultIds: string[]
  ): Promise<{
    [resultId: string]: number;
  }> {
    const commentsCollection = await getGameResultCommentsCollection();

    const commentCounts = await commentsCollection
      .aggregate([
        {
          $match: {
            resultId: { $in: resultIds },
            isModerated: { $ne: true },
          },
        },
        {
          $group: {
            _id: '$resultId',
            count: { $sum: 1 },
          },
        },
      ])
      .toArray();

    const countsMap: { [resultId: string]: number } = {};
    resultIds.forEach(resultId => {
      const found = commentCounts.find(item => item._id === resultId);
      countsMap[resultId] = found ? found.count : 0;
    });

    return countsMap;
  }

  static async deleteComment(
    commentId: string,
    userId: string
  ): Promise<boolean> {
    const commentsCollection = await getGameResultCommentsCollection();
    const result = await commentsCollection.deleteOne({
      id: commentId,
      userId,
    });
    return result.deletedCount > 0;
  }

  static async updateComment(
    commentId: string,
    userId: string,
    newContent: string
  ): Promise<{ success: boolean; error?: string }> {
    // Moderate content
    const moderation =
      await ContentModerationService.moderateContent(newContent);

    if (!moderation.isAllowed) {
      return {
        success: false,
        error: moderation.reason || 'Comentário não permitido',
      };
    }

    const commentsCollection = await getGameResultCommentsCollection();
    const sanitizedContent =
      ContentModerationService.sanitizeContent(newContent);

    const result = await commentsCollection.updateOne(
      { id: commentId, userId },
      {
        $set: {
          content: sanitizedContent,
          isModerated: moderation.action === 'flag',
          moderationReason:
            moderation.action === 'flag' ? moderation.reason : undefined,
          updatedAt: new Date(),
        },
      }
    );

    return { success: result.modifiedCount > 0 };
  }

  // Moderation functionality
  static async getModerationQueue(limit = 20): Promise<GameResultComment[]> {
    const commentsCollection = await getGameResultCommentsCollection();

    return await commentsCollection
      .aggregate<GameResultComment>([
        { $match: { isModerated: true } },
        { $sort: { createdAt: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: 'id',
            as: 'user',
          },
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            id: 1,
            resultId: 1,
            userId: 1,
            content: 1,
            isModerated: 1,
            moderationReason: 1,
            createdAt: 1,
            updatedAt: 1,
            user: {
              id: '$user.id',
              name: '$user.name',
              image: '$user.image',
            },
          },
        },
      ])
      .toArray();
  }

  static async approveComment(commentId: string): Promise<boolean> {
    const commentsCollection = await getGameResultCommentsCollection();
    const result = await commentsCollection.updateOne(
      { id: commentId },
      {
        $set: {
          isModerated: false,
          moderationReason: undefined,
          updatedAt: new Date(),
        },
      }
    );
    return result.modifiedCount > 0;
  }

  static async rejectComment(commentId: string): Promise<boolean> {
    const commentsCollection = await getGameResultCommentsCollection();
    const result = await commentsCollection.deleteOne({ id: commentId });
    return result.deletedCount > 0;
  }
}
