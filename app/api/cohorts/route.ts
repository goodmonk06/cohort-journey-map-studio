import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { createCohortSchema } from '@/lib/validations';
import { withErrorHandler, successResponse, createdResponse } from '@/lib/api-handler';
import { logger } from '@/lib/logger';
import { metrics } from '@/lib/metrics';

// GET /api/cohorts - List all cohorts
export const GET = withErrorHandler(async () => {
  logger.info('Fetching all cohorts');

  const cohorts = await prisma.cohort.findMany({
    orderBy: { startDate: 'desc' },
    include: {
      _count: {
        select: {
          members: true,
          milestones: true,
          eventAnnotations: true,
        },
      },
    },
  });

  metrics.increment('cohorts_listed', { count: cohorts.length });
  return successResponse(cohorts);
});

// POST /api/cohorts - Create a new cohort
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validatedData = createCohortSchema.parse(body);

  logger.info('Creating cohort', { key: validatedData.key, name: validatedData.name });

  const cohort = await prisma.cohort.create({
    data: {
      communityId: validatedData.communityId,
      key: validatedData.key,
      name: validatedData.name,
      descriptionMarkdown: validatedData.descriptionMarkdown,
      startDate: new Date(validatedData.startDate),
      endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
    },
  });

  metrics.increment('cohorts_created');
  logger.info('Cohort created', { cohortId: cohort.id });

  return createdResponse(cohort);
});
