import { ObjectId } from 'mongodb';

export const ECONOMY_SETTING_KINDS = ['points'] as const;

export type EconomySettingKind = (typeof ECONOMY_SETTING_KINDS)[number];

export const POINT_SETTING_TYPES = [
  'achievement_reward',
  'daily_challenge_reward',
  'game_points_divisor',
  'game_rank_bonus',
  'creator_royalty',
  'daily_login_reward',
  'daily_login_multiplier',
  'daily_login_multiplier_cap',
  'store_item_cost',
  'music_price_default',
  'music_mastery_reward',
] as const;

export type PointSettingType = (typeof POINT_SETTING_TYPES)[number];

export interface EconomySettingBase {
  _id?: string | ObjectId;
  id: string;
  kind: EconomySettingKind;
  description?: string;
  isActive: boolean;
  source?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface PointEconomySetting extends EconomySettingBase {
  kind: 'points';
  type: PointSettingType;
  identifier: string;
  value: number;
}

export type EconomySetting = PointEconomySetting;

export interface SerializedEconomySettingBase
  extends Omit<EconomySettingBase, '_id' | 'createdAt' | 'updatedAt'> {
  _id?: string;
  createdAt: string;
  updatedAt: string;
}

export type SerializedPointEconomySetting = Omit<
  PointEconomySetting,
  '_id' | 'createdAt' | 'updatedAt'
> &
  SerializedEconomySettingBase;

export type SerializedEconomySetting = SerializedPointEconomySetting;
