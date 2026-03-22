import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getServerSession } from 'next-auth';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import {
  getAchievementsCollection,
  getEconomySettingsCollection,
} from '@/lib/database/collections';
import { DELETE, GET, PATCH, POST, PUT } from '../points/route';
import {
  createRequest,
  InMemoryCollection,
  readJsonResponse,
} from './test-helpers';

const economyCollection = new InMemoryCollection<any>();
const achievementsCollection = {
  find: () => ({
    sort: () => ({
      toArray: async () => [],
    }),
  }),
};

vi.mock('next-auth', () => ({
  getServerSession: vi.fn(),
}));

vi.mock('@/lib/utils/admin-permission', () => ({
  checkAdminPermission: vi.fn(),
}));

vi.mock('@/lib/database/collections', () => ({
  getEconomySettingsCollection: vi.fn(),
  getAchievementsCollection: vi.fn(),
}));

vi.mock('@/lib/economy/defaults', () => ({
  buildDefaultPointSettings: vi.fn(async () => []),
}));

vi.mock('@/lib/utils/error-handler', () => ({
  handleServiceError: (error: unknown) => {
    throw error;
  },
}));

const getServerSessionMock = vi.mocked(getServerSession);
const checkAdminPermissionMock = vi.mocked(checkAdminPermission);
const getEconomySettingsCollectionMock = vi.mocked(
  getEconomySettingsCollection
);
const getAchievementsCollectionMock = vi.mocked(getAchievementsCollection);

describe('Admin economy points route', () => {
  beforeEach(() => {
    economyCollection.reset();
    getServerSessionMock.mockReset();
    checkAdminPermissionMock.mockReset();
    getEconomySettingsCollectionMock.mockResolvedValue(
      economyCollection as never
    );
    getAchievementsCollectionMock.mockResolvedValue(
      achievementsCollection as never
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 for unauthenticated users', async () => {
    getServerSessionMock.mockResolvedValue(null);

    const response = (await GET(
      createRequest('/api/admin/economy-settings/points')
    ))!;
    const payload = await readJsonResponse(response);

    expect(response.status).toBe(401);
    expect(payload.success).toBe(false);
    expect(payload.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 403 for non-admin users', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'user@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(false);

    const response = (await GET(
      createRequest('/api/admin/economy-settings/points')
    ))!;
    const payload = await readJsonResponse(response);

    expect(response.status).toBe(403);
    expect(payload.success).toBe(false);
    expect(payload.error.code).toBe('FORBIDDEN');
  });

  it('creates and lists point settings for admins', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const createResponse = (await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'achievement_reward',
          identifier: 'first_challenge_win',
          value: 100,
          description: 'Recompensa por vencer o primeiro desafio',
        },
      })
    ))!;
    const createPayload = await readJsonResponse(createResponse);

    expect(createResponse.status).toBe(201);
    expect(createPayload.success).toBe(true);
    expect(createPayload.data.id).toBe(
      'point:achievement_reward:first_challenge_win'
    );

    const listResponse = (await GET(
      createRequest('/api/admin/economy-settings/points')
    ))!;
    const listPayload = await readJsonResponse(listResponse);

    expect(listResponse.status).toBe(200);
    expect(listPayload.success).toBe(true);
    expect(listPayload.data).toHaveLength(1);
    expect(listPayload.data[0].identifier).toBe('first_challenge_win');
  });

  it('validates negative point values', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const response = (await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'achievement_reward',
          identifier: 'invalid_reward',
          value: -50,
        },
      })
    ))!;
    const payload = await readJsonResponse(response);

    expect(response.status).toBe(400);
    expect(payload.success).toBe(false);
    expect(payload.error.message).toContain('positive');
  });

  it('validates required identifier on create', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const response = (await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'daily_challenge_reward',
          value: 75,
        },
      })
    ))!;
    const payload = await readJsonResponse(response);

    expect(response.status).toBe(400);
    expect(payload.success).toBe(false);
    expect(payload.error.message).toContain('Identifier');
  });

  it('reads a point setting by id and returns 404 when missing', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'store_item_cost',
          identifier: 'exclusive_skin_01',
          value: 500,
          description: 'Custo da skin exclusiva #01',
        },
      })
    );

    const existingResponse = (await GET(
      createRequest(
        '/api/admin/economy-settings/points?id=point:store_item_cost:exclusive_skin_01'
      )
    ))!;
    const existingPayload = await readJsonResponse(existingResponse);

    expect(existingResponse.status).toBe(200);
    expect(existingPayload.data.identifier).toBe('exclusive_skin_01');

    const missingResponse = (await GET(
      createRequest('/api/admin/economy-settings/points?id=non_existent_id')
    ))!;
    const missingPayload = await readJsonResponse(missingResponse);

    expect(missingResponse.status).toBe(404);
    expect(missingPayload.success).toBe(false);
  });

  it('updates point settings through PUT and PATCH', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const createResponse = (await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'achievement_reward',
          identifier: 'first_win',
          value: 100,
        },
      })
    ))!;
    const createdPayload = await readJsonResponse(createResponse);

    const updateResponse = (await PUT(
      createRequest('/api/admin/economy-settings/points', {
        method: 'PUT',
        body: {
          id: createdPayload.data.id,
          value: 150,
          description: 'Recompensa atualizada',
        },
      })
    ))!;
    const updatePayload = await readJsonResponse(updateResponse);

    expect(updateResponse.status).toBe(200);
    expect(updatePayload.data.value).toBe(150);

    const patchResponse = (await PATCH(
      createRequest('/api/admin/economy-settings/points', {
        method: 'PATCH',
        body: {
          id: createdPayload.data.id,
          description: 'Descricao ajustada',
        },
      })
    ))!;
    const patchPayload = await readJsonResponse(patchResponse);

    expect(patchResponse.status).toBe(200);
    expect(patchPayload.data.description).toBe('Descricao ajustada');
  });

  it('returns 404 when updating a missing point setting', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const response = (await PUT(
      createRequest('/api/admin/economy-settings/points', {
        method: 'PUT',
        body: {
          id: 'non_existent_id',
          value: 200,
        },
      })
    ))!;
    const payload = await readJsonResponse(response);

    expect(response.status).toBe(404);
    expect(payload.success).toBe(false);
  });

  it('deletes point settings and returns 404 on repeated deletion', async () => {
    getServerSessionMock.mockResolvedValue({
      user: { email: 'admin@example.com' },
    });
    checkAdminPermissionMock.mockResolvedValue(true);

    const createResponse = (await POST(
      createRequest('/api/admin/economy-settings/points', {
        method: 'POST',
        body: {
          type: 'store_item_cost',
          identifier: 'exclusive_skin_02',
          value: 900,
        },
      })
    ))!;
    const createPayload = await readJsonResponse(createResponse);

    const deleteResponse = (await DELETE(
      createRequest(
        `/api/admin/economy-settings/points?id=${createPayload.data.id}`,
        { method: 'DELETE' }
      )
    ))!;
    const deletePayload = await readJsonResponse(deleteResponse);

    expect(deleteResponse.status).toBe(200);
    expect(deletePayload.data.id).toBe(createPayload.data.id);

    const repeatedDeleteResponse = (await DELETE(
      createRequest(
        `/api/admin/economy-settings/points?id=${createPayload.data.id}`,
        { method: 'DELETE' }
      )
    ))!;
    const repeatedDeletePayload = await readJsonResponse(
      repeatedDeleteResponse
    );

    expect(repeatedDeleteResponse.status).toBe(404);
    expect(repeatedDeletePayload.success).toBe(false);
  });
});
