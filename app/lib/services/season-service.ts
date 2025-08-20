import { getSeasonsCollection } from '../database/collections';
import { Season } from '../types/collections';

export class SeasonService {
  static async getAllSeasons(): Promise<Season[]> {
    const seasonsCollection = await getSeasonsCollection();
    return seasonsCollection.find({}).sort({ startDate: -1 }).toArray();
  }

  static async getSeasonById(id: string): Promise<Season | null> {
    const seasonsCollection = await getSeasonsCollection();
    return seasonsCollection.findOne({ id });
  }

  static async getActiveSeasons(): Promise<Season[]> {
    const seasonsCollection = await getSeasonsCollection();
    const now = new Date();
    return seasonsCollection
      .find({
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
      .sort({ startDate: -1 })
      .toArray();
  }

  static async createSeason(
    seasonData: Omit<Season, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<Season> {
    const seasonsCollection = await getSeasonsCollection();
    const season: Season = {
      ...seasonData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await seasonsCollection.insertOne(season);
    return { ...season, _id: result.insertedId };
  }

  static async updateSeason(
    id: string,
    updates: Partial<Season>
  ): Promise<Season | null> {
    const seasonsCollection = await getSeasonsCollection();
    const result = await seasonsCollection.findOneAndUpdate(
      { id },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );
    return result;
  }

  static async deleteSeason(id: string): Promise<boolean> {
    const seasonsCollection = await getSeasonsCollection();
    const result = await seasonsCollection.deleteOne({ id });
    return result.deletedCount > 0;
  }
}
