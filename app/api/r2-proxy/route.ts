import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

const R2_DOMAIN = 'data.rhyffy.com';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileUrl = searchParams.get('url');
  const format = searchParams.get('format'); // 'json', 'audio', 'binary'

  if (!fileUrl) {
    return NextResponse.json(
      createErrorResponse('BAD_REQUEST', 'URL do arquivo é obrigatória'),
      { status: 400 }
    );
  }

  try {
    const url = new URL(fileUrl);
    if (url.hostname !== R2_DOMAIN) {
      return NextResponse.json(
        createErrorResponse(
          'BAD_REQUEST',
          'URL inválida. Apenas domínios R2 permitidos.'
        ),
        { status: 400 }
      );
    }

    const response = await fetch(fileUrl, {
      headers: {
        'User-Agent': 'Rhyffy-Proxy/1.0',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        createErrorResponse(
          'INTERNAL_ERROR',
          `Falha ao buscar o arquivo do R2: ${response.statusText}`
        ),
        { status: response.status }
      );
    }

    // Handle different formats
    if (format === 'audio' || format === 'binary') {
      const arrayBuffer = await response.arrayBuffer();
      const contentType =
        response.headers.get('content-type') || 'application/octet-stream';

      return new NextResponse(arrayBuffer, {
        headers: {
          'Content-Type': contentType,
          'Content-Length': arrayBuffer.byteLength.toString(),
          'Cache-Control': 'public, max-age=31536000',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Default: JSON format
    const data = await response.json();

    return NextResponse.json(createSuccessResponse(data), {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    handleServiceError(error, 'Error in R2 proxy');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Erro interno do servidor no proxy'
      ),
      { status: 500 }
    );
  }
}
