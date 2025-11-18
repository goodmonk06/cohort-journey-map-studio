import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { createMemberJourneyEntrySchema } from '@/lib/validations';
import { withErrorHandler, successResponse, createdResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { logger } from '@/lib/logger';

type Params = Promise<{ id: string; memberId: string }>;

// GET /api/cohorts/[id]/members/[memberId]/journey - Get member journey entries
export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Params }) => {
  const { id: cohortId, memberId } = await params;

  logger.info('Fetching member journey', { cohortId, memberId });

  // Find the cohort member
  const cohortMember = await prisma.cohortMember.findFirst({
    where: {
      cohortId,
      memberId,
    },
    include: {
      journeyEntries: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!cohortMember) {
    throw new NotFoundError('Cohort member', `${cohortId}/${memberId}`);
  }

  return successResponse({
    cohortMember,
    entries: cohortMember.journeyEntries,
  });
});

// POST /api/cohorts/[id]/members/[memberId]/journey - Add journey entry
export const POST = withErrorHandler(async (request: NextRequest, { params }: { params: Params }) => {
  const { id: cohortId, memberId } = await params;
  const body = await request.json();
  const validatedData = createMemberJourneyEntrySchema.parse(body);

  logger.info('Creating journey entry', { cohortId, memberId });

  // Find the cohort member
  const cohortMember = await prisma.cohortMember.findFirst({
    where: {
      cohortId,
      memberId,
    },
  });

  if (!cohortMember) {
    throw new NotFoundError('Cohort member', `${cohortId}/${memberId}`);
  }

  const entry = await prisma.memberJourneyEntry.create({
    data: {
      cohortMemberId: cohortMember.id,
      memberId,
      entryType: validatedData.entryType,
      title: validatedData.title,
      contentMarkdown: validatedData.contentMarkdown,
      sentiment: validatedData.sentiment,
      isPrivate: validatedData.isPrivate,
    },
  });

  logger.info('Journey entry created', { entryId: entry.id });
  return createdResponse(entry);
});
