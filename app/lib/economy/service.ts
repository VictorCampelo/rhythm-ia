import { getEconomySettingsCollection } from '@/lib/database/collections';
import { buildDefaultPointSettings } from '@/lib/economy/defaults';
import {
  CreatePointSettingInput,
  UpdatePointSettingInput,
} from '@/lib/schemas/economy-settings';
import {
  PointEconomySetting,
  SerializedPointEconomySetting,
} from '@/lib/types/economy-settings';

class EconomySettingsError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'EconomySettingsError';
  }
}

function buildPointSettingId(type: string, identifier: string) {
  return `point:${type}:${identifier}`;
}

function serializePointSetting(
  setting: PointEconomySetting
): SerializedPointEconomySetting {
  return {
    ...setting,
    _id: setting._id?.toString(),
    createdAt: setting.createdAt.toISOString(),
    updatedAt: setting.updatedAt.toISOString(),
  };
}

async function ensureEconomySettingsIndexes() {
  const collection = await getEconomySettingsCollection();

  await Promise.all([
    collection.createIndex({ id: 1 }, { unique: true }),
    collection.createIndex(
      { kind: 1, type: 1, identifier: 1 },
      {
        unique: true,
        partialFilterExpression: { kind: 'points' },
      }
    ),
  ]);
}

export async function ensureEconomySettingsSeeded() {
  const collection = await getEconomySettingsCollection();

  await ensureEconomySettingsIndexes();

  const totalDocuments = await collection.countDocuments();
  if (totalDocuments > 0) {
    return;
  }

  const defaults = await buildDefaultPointSettings();
  if (defaults.length === 0) {
    return;
  }

  await collection.insertMany(defaults, { ordered: false });
}

export async function listPointSettings() {
  await ensureEconomySettingsSeeded();
  const collection = await getEconomySettingsCollection();
  const settings = await collection
    .find<PointEconomySetting>({ kind: 'points' })
    .sort({ type: 1, identifier: 1 })
    .toArray();

  return settings.map(setting => serializePointSetting(setting));
}

export async function getPointSettingById(id: string) {
  await ensureEconomySettingsSeeded();
  const collection = await getEconomySettingsCollection();
  const setting = await collection.findOne<PointEconomySetting>({
    kind: 'points',
    id,
  });

  if (!setting) {
    throw new EconomySettingsError('NOT_FOUND', 404, 'Point setting not found');
  }

  return serializePointSetting(setting);
}

export async function createPointSetting(input: CreatePointSettingInput) {
  await ensureEconomySettingsSeeded();
  const collection = await getEconomySettingsCollection();
  const id = buildPointSettingId(input.type, input.identifier);

  const existingSetting = await collection.findOne<PointEconomySetting>({
    kind: 'points',
    $or: [{ id }, { type: input.type, identifier: input.identifier }],
  });

  if (existingSetting) {
    throw new EconomySettingsError(
      'CONFLICT',
      409,
      'A point setting with this identifier already exists'
    );
  }

  const now = new Date();
  const setting: PointEconomySetting = {
    id,
    kind: 'points',
    type: input.type,
    identifier: input.identifier,
    value: input.value,
    description: input.description,
    isActive: input.isActive ?? true,
    source: input.source ?? 'admin-api',
    metadata: input.metadata,
    createdAt: now,
    updatedAt: now,
  };

  await collection.insertOne(setting);
  return serializePointSetting(setting);
}

export async function updatePointSetting(input: UpdatePointSettingInput) {
  const collection = await getEconomySettingsCollection();
  const existingSetting = await collection.findOne<PointEconomySetting>({
    kind: 'points',
    id: input.id,
  });

  if (!existingSetting) {
    throw new EconomySettingsError('NOT_FOUND', 404, 'Point setting not found');
  }

  if (
    input.type &&
    input.identifier &&
    (input.type !== existingSetting.type ||
      input.identifier !== existingSetting.identifier)
  ) {
    const duplicatedSetting = await collection.findOne<PointEconomySetting>({
      kind: 'points',
      type: input.type,
      identifier: input.identifier,
      id: { $ne: input.id },
    });

    if (duplicatedSetting) {
      throw new EconomySettingsError(
        'CONFLICT',
        409,
        'A point setting with this identifier already exists'
      );
    }
  }

  const updateData: Partial<PointEconomySetting> = {
    updatedAt: new Date(),
  };

  if (input.type !== undefined) updateData.type = input.type;
  if (input.identifier !== undefined) updateData.identifier = input.identifier;
  if (input.value !== undefined) updateData.value = input.value;
  if (input.description !== undefined)
    updateData.description = input.description;
  if (input.isActive !== undefined) updateData.isActive = input.isActive;
  if (input.source !== undefined) updateData.source = input.source;
  if (input.metadata !== undefined) updateData.metadata = input.metadata;

  await collection.updateOne(
    { kind: 'points', id: input.id },
    { $set: updateData }
  );

  const updatedSetting = await collection.findOne<PointEconomySetting>({
    kind: 'points',
    id: input.id,
  });

  if (!updatedSetting) {
    throw new EconomySettingsError('NOT_FOUND', 404, 'Point setting not found');
  }

  return serializePointSetting(updatedSetting);
}

export async function deletePointSetting(id: string) {
  const collection = await getEconomySettingsCollection();
  const existingSetting = await collection.findOne<PointEconomySetting>({
    kind: 'points',
    id,
  });

  if (!existingSetting) {
    throw new EconomySettingsError('NOT_FOUND', 404, 'Point setting not found');
  }

  await collection.deleteOne({ kind: 'points', id });
  return serializePointSetting(existingSetting);
}

export function isEconomySettingsError(
  error: unknown
): error is EconomySettingsError {
  return error instanceof EconomySettingsError;
}
