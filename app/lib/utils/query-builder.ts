export class MusicQueryBuilder {
  private query: any = {};
  private sortOptions: any = { title: 1 };

  static create() {
    return new MusicQueryBuilder();
  }

  excludePremium(exclude: boolean = true) {
    if (exclude) {
      this.query.$and = this.query.$and || [];
      this.query.$and.push({
        $or: [{ isPremium: { $exists: false } }, { isPremium: false }],
      });
    }
    return this;
  }

  byPeriod(period?: string | null) {
    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      this.query.createdAt = { $gte: oneWeekAgo };
      this.sortOptions = { createdAt: -1 };
    }
    return this;
  }

  bySeasonId(seasonId?: string) {
    if (seasonId) {
      this.query.seasonId = seasonId;
    }
    return this;
  }

  isActive(active: boolean = true) {
    this.query.isActive = active;
    return this;
  }

  build() {
    return { query: this.query, sort: this.sortOptions };
  }
}

export class LeaderboardQueryBuilder {
  private query: any = {};
  private sortOptions: any = { score: -1, playedAt: -1 };

  static create() {
    return new LeaderboardQueryBuilder();
  }

  byPeriod(period?: string) {
    if (!period || period === 'all_time') {
      return this;
    }

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case 'weekly':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'monthly':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'yearly':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        return this;
    }

    this.query.playedAt = { $gte: startDate };
    return this;
  }

  byPlatform(platform?: string) {
    if (platform && platform !== 'all') {
      this.query['deviceInfo.platform'] = platform;
    }
    return this;
  }

  bySongId(songId?: string) {
    if (songId) {
      this.query.songId = songId;
    }
    return this;
  }

  byUserId(userId?: string) {
    if (userId) {
      this.query.userId = userId;
    }
    return this;
  }

  build() {
    return { query: this.query, sort: this.sortOptions };
  }
}

export class AchievementQueryBuilder {
  private query: any = {};
  private sortOptions: any = { rarity: 1, pointsReward: 1 };

  static create() {
    return new AchievementQueryBuilder();
  }

  isActive(active: boolean = true) {
    this.query.isActive = active;
    return this;
  }

  byCategory(category?: string) {
    if (category) {
      this.query.category = category;
    }
    return this;
  }

  byRarity(rarity?: string) {
    if (rarity) {
      this.query.rarity = rarity;
    }
    return this;
  }

  isSeasonal(seasonal?: boolean) {
    if (seasonal !== undefined) {
      this.query.isSeasonal = seasonal;
    }
    return this;
  }

  isDaily(daily?: boolean) {
    if (daily !== undefined) {
      this.query.isDaily = daily;
    }
    return this;
  }

  build() {
    return { query: this.query, sort: this.sortOptions };
  }
}
