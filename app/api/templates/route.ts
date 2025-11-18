import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { createCohortTemplateSchema } from '@/lib/validations';
import { withErrorHandler, successResponse, createdResponse } from '@/lib/api-handler';
import { logger } from '@/lib/logger';
import { metrics } from '@/lib/metrics';

// GET /api/templates - List all cohort templates
export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const isPublic = searchParams.get('public');

  logger.info('Fetching cohort templates', { category, isPublic });

  const where: {
    category?: string;
    isPublic?: boolean;
  } = {};

  if (category) where.category = category;
  if (isPublic !== null) where.isPublic = isPublic === 'true';

  const templates = await prisma.cohortTemplate.findMany({
    where,
    include: {
      _count: {
        select: {
          cohorts: true,
          milestones: true,
        },
      },
    },
    orderBy: { usageCount: 'desc' },
  });

  metrics.increment('templates_listed', { count: templates.length });
  return successResponse(templates);
});

// POST /api/templates - Create a new cohort template
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validatedData = createCohortTemplateSchema.parse(body);

  logger.info('Creating cohort template', { key: validatedData.key });

  const template = await prisma.cohortTemplate.create({
    data: {
      key: validatedData.key,
      name: validatedData.name,
      descriptionMarkdown: validatedData.descriptionMarkdown,
      category: validatedData.category,
      durationDays: validatedData.durationDays,
      isPublic: validatedData.isPublic,
      tagsJson: validatedData.tagsJson,
      settingsJson: validatedData.settingsJson,
    },
  });

  metrics.increment('templates_created');
  logger.info('Template created', { templateId: template.id });

  return createdResponse(template);
});
