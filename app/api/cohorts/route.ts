import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createCohortSchema } from '@/lib/validations';

// GET /api/cohorts - List all cohorts
export async function GET() {
  try {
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

    return NextResponse.json(cohorts);
  } catch (error) {
    console.error('Error fetching cohorts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cohorts' },
      { status: 500 }
    );
  }
}

// POST /api/cohorts - Create a new cohort
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createCohortSchema.parse(body);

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

    return NextResponse.json(cohort, { status: 201 });
  } catch (error) {
    console.error('Error creating cohort:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create cohort' },
      { status: 500 }
    );
  }
}
