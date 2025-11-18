import { NextRequest } from 'next/server';
import { withErrorHandler, successResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { adapters } from '@/lib/adapters';
import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

type Params = Promise<{ id: string }>;

// GET /api/cohorts/[id]/insights - Get AI-generated insights for a cohort
export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Params }) => {
  const { id: cohortId } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  logger.info('Fetching cohort insights', { cohortId, type });

  // Verify cohort exists
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
  });

  if (!cohort) {
    throw new NotFoundError('Cohort', cohortId);
  }

  // Get different types of insights
  const [recommendations, health, patterns] = await Promise.all([
    adapters.aiRecommendation.getRecommendations(cohortId),
    adapters.aiRecommendation.analyzeHealth(cohortId),
    adapters.aiRecommendation.generateInsights(cohortId),
  ]);

  return successResponse({
    cohortId,
    recommendations,
    health,
    patterns,
    generatedAt: new Date(),
  });
});
