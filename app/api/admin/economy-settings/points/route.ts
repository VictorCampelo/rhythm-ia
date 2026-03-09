import {
  createPointSetting,
  deletePointSetting,
  getPointSettingById,
  isEconomySettingsError,
  listPointSettings,
  updatePointSetting,
} from '@/lib/economy/service';
import {
  getRequestId,
  readOptionalJsonBody,
  requireAdminAccess,
} from '@/lib/economy/admin-api';
import {
  createPointSettingSchema,
  pointSettingIdSchema,
  updatePointSettingSchema,
} from '@/lib/schemas/economy-settings';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const access = await requireAdminAccess();
    if ('errorResponse' in access) {
      return access.errorResponse;
    }

    const id = await getRequestId(request);
    if (id) {
      const idResult = pointSettingIdSchema.safeParse({ id });
      if (!idResult.success) {
        return NextResponse.json(
          createErrorResponse(
            'VALIDATION_ERROR',
            idResult.error.issues[0]?.message || 'Invalid id'
          ),
          { status: 400 }
        );
      }

      const setting = await getPointSettingById(idResult.data.id);
      return NextResponse.json(createSuccessResponse(setting));
    }

    const settings = await listPointSettings();
    return NextResponse.json(createSuccessResponse(settings));
  } catch (error) {
    if (isEconomySettingsError(error)) {
      return NextResponse.json(
        createErrorResponse(error.code, error.message),
        { status: error.status }
      );
    }

    handleServiceError(error, 'GET /api/admin/economy-settings/points');
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireAdminAccess();
    if ('errorResponse' in access) {
      return access.errorResponse;
    }

    const body = await readOptionalJsonBody(request);
    const result = createPointSettingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse(
          'VALIDATION_ERROR',
          result.error.issues[0]?.message || 'Invalid request body'
        ),
        { status: 400 }
      );
    }

    const setting = await createPointSetting(result.data);
    return NextResponse.json(createSuccessResponse(setting), { status: 201 });
  } catch (error) {
    if (isEconomySettingsError(error)) {
      return NextResponse.json(
        createErrorResponse(error.code, error.message),
        { status: error.status }
      );
    }

    handleServiceError(error, 'POST /api/admin/economy-settings/points');
  }
}

async function updateHandler(request: NextRequest) {
  try {
    const access = await requireAdminAccess();
    if ('errorResponse' in access) {
      return access.errorResponse;
    }

    const body = await readOptionalJsonBody(request);
    const result = updatePointSettingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse(
          'VALIDATION_ERROR',
          result.error.issues[0]?.message || 'Invalid request body'
        ),
        { status: 400 }
      );
    }

    const setting = await updatePointSetting(result.data);
    return NextResponse.json(createSuccessResponse(setting));
  } catch (error) {
    if (isEconomySettingsError(error)) {
      return NextResponse.json(
        createErrorResponse(error.code, error.message),
        { status: error.status }
      );
    }

    handleServiceError(error, 'PUT /api/admin/economy-settings/points');
  }
}

export async function PUT(request: NextRequest) {
  return updateHandler(request);
}

export async function PATCH(request: NextRequest) {
  return updateHandler(request);
}

export async function DELETE(request: NextRequest) {
  try {
    const access = await requireAdminAccess();
    if ('errorResponse' in access) {
      return access.errorResponse;
    }

    const id = await getRequestId(request);
    const result = pointSettingIdSchema.safeParse({ id });

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse(
          'VALIDATION_ERROR',
          result.error.issues[0]?.message || 'Id is required'
        ),
        { status: 400 }
      );
    }

    const deletedSetting = await deletePointSetting(result.data.id);
    return NextResponse.json(createSuccessResponse(deletedSetting));
  } catch (error) {
    if (isEconomySettingsError(error)) {
      return NextResponse.json(
        createErrorResponse(error.code, error.message),
        { status: error.status }
      );
    }

    handleServiceError(error, 'DELETE /api/admin/economy-settings/points');
  }
}
