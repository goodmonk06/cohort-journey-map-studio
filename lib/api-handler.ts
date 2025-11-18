/**
 * API route handler wrapper with error handling
 */

import { NextRequest, NextResponse } from 'next/server';
import { formatErrorResponse, getStatusCode } from './errors';
import { logger } from './logger';

type ApiHandler<T = unknown> = (
  request: NextRequest,
  context?: { params: Promise<Record<string, string>> }
) => Promise<NextResponse<T>>;

/**
 * Wraps an API handler with standardized error handling
 */
export function withErrorHandler<T = unknown>(
  handler: ApiHandler<T>
): ApiHandler<T> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      logger.error('API error:', error);

      const errorResponse = formatErrorResponse(error);
      const statusCode = getStatusCode(error);

      return NextResponse.json(errorResponse, { status: statusCode });
    }
  };
}

/**
 * Success response helper
 */
export function successResponse<T>(data: T, status: number = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

/**
 * Created response helper
 */
export function createdResponse<T>(data: T): NextResponse<T> {
  return NextResponse.json(data, { status: 201 });
}

/**
 * No content response helper
 */
export function noContentResponse(): NextResponse {
  return new NextResponse(null, { status: 204 });
}
