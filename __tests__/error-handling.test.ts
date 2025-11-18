import {
  AppError,
  ValidationError,
  NotFoundError,
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  formatErrorResponse,
  getStatusCode,
} from '../lib/errors';

describe('Error Classes', () => {
  test('AppError should have correct properties', () => {
    const error = new AppError('Test error', 500, 'TEST_CODE');

    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(500);
    expect(error.code).toBe('TEST_CODE');
    expect(error.name).toBe('AppError');
  });

  test('ValidationError should have 400 status code', () => {
    const error = new ValidationError('Invalid input', { field: 'email' });

    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.details).toEqual({ field: 'email' });
  });

  test('NotFoundError should have 404 status code', () => {
    const error = new NotFoundError('User', '123');

    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toContain('User');
    expect(error.message).toContain('123');
  });

  test('ConflictError should have 409 status code', () => {
    const error = new ConflictError('Resource already exists');

    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('CONFLICT');
  });

  test('UnauthorizedError should have 401 status code', () => {
    const error = new UnauthorizedError();

    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('UNAUTHORIZED');
  });

  test('ForbiddenError should have 403 status code', () => {
    const error = new ForbiddenError('Access denied');

    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('FORBIDDEN');
  });
});

describe('formatErrorResponse', () => {
  test('should format AppError correctly', () => {
    const error = new NotFoundError('Cohort', '123');
    const response = formatErrorResponse(error);

    expect(response.error.message).toContain('Cohort');
    expect(response.error.statusCode).toBe(404);
    expect(response.error.code).toBe('NOT_FOUND');
  });

  test('should handle Prisma unique constraint error', () => {
    const prismaError = {
      code: 'P2002',
      meta: { target: ['email'] },
    };

    const response = formatErrorResponse(prismaError);

    expect(response.error.statusCode).toBe(409);
    expect(response.error.code).toBe('UNIQUE_CONSTRAINT');
  });

  test('should handle Prisma not found error', () => {
    const prismaError = {
      code: 'P2025',
    };

    const response = formatErrorResponse(prismaError);

    expect(response.error.statusCode).toBe(404);
    expect(response.error.code).toBe('NOT_FOUND');
  });

  test('should handle Zod validation errors', () => {
    const zodError = {
      issues: [{ message: 'Required', path: ['name'] }],
    };

    const response = formatErrorResponse(zodError);

    expect(response.error.statusCode).toBe(400);
    expect(response.error.code).toBe('VALIDATION_ERROR');
  });

  test('should handle generic errors', () => {
    const error = new Error('Something went wrong');
    const response = formatErrorResponse(error);

    expect(response.error.statusCode).toBe(500);
    expect(response.error.code).toBe('INTERNAL_ERROR');
    expect(response.error.message).toBe('Something went wrong');
  });

  test('should handle unknown errors', () => {
    const response = formatErrorResponse('string error');

    expect(response.error.statusCode).toBe(500);
    expect(response.error.code).toBe('INTERNAL_ERROR');
  });
});

describe('getStatusCode', () => {
  test('should return correct status code for AppError', () => {
    const error = new ValidationError('Invalid');
    expect(getStatusCode(error)).toBe(400);
  });

  test('should return 409 for Prisma unique constraint', () => {
    expect(getStatusCode({ code: 'P2002' })).toBe(409);
  });

  test('should return 404 for Prisma not found', () => {
    expect(getStatusCode({ code: 'P2025' })).toBe(404);
  });

  test('should return 400 for Zod errors', () => {
    expect(getStatusCode({ issues: [] })).toBe(400);
  });

  test('should return 500 for unknown errors', () => {
    expect(getStatusCode(new Error('Unknown'))).toBe(500);
  });
});
