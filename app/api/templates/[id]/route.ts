import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { withErrorHandler, successResponse, noContentResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { logger } from '@/lib/logger';

type Params = Promise<{ id: string }>;

// GET /api/templates/[id] - Get a template with all milestones
export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Params }) => {
  const { id } = await params;

  logger.info('Fetching template', { templateId: id });

  const template = await prisma.cohortTemplate.findUnique({
    where: { id },
    include: {
      milestones: {
        orderBy: { orderIndex: 'asc' },
      },
      _count: {
        select: {
          cohorts: true,
        },
      },
    },
  });

  if (!template) {
    throw new NotFoundError('Template', id);
  }

  return successResponse(template);
});

// DELETE /api/templates/[id] - Delete a template
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: { params: Params }) => {
  const { id } = await params;

  logger.info('Deleting template', { templateId: id });

  await prisma.cohortTemplate.delete({
    where: { id },
  });

  return noContentResponse();
});
