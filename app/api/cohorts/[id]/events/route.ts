import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createEventAnnotationSchema } from '@/lib/validations';

type Params = Promise<{ id: string }>;

// POST /api/cohorts/[id]/events - Create an event annotation
export async function POST(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id: cohortId } = await params;

  try {
    const body = await request.json();
    const validatedData = createEventAnnotationSchema.parse(body);

    const event = await prisma.journeyEventAnnotation.create({
      data: {
        cohortId,
        milestoneId: validatedData.milestoneId || null,
        eventType: validatedData.eventType,
        summaryMarkdown: validatedData.summaryMarkdown,
        impactScore: validatedData.impactScore,
        metaJson: validatedData.metaJson,
        ts: validatedData.ts ? new Date(validatedData.ts) : new Date(),
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error('Error creating event annotation:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create event annotation' },
      { status: 500 }
    );
  }
}

// GET /api/cohorts/[id]/events - Get event annotations with aggregated impact
export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id: cohortId } = await params;

  try {
    const events = await prisma.journeyEventAnnotation.findMany({
      where: { cohortId },
      orderBy: { ts: 'asc' },
      include: {
        milestone: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    // Calculate aggregate impact by milestone
    const impactByMilestone = await prisma.journeyEventAnnotation.groupBy({
      by: ['milestoneId'],
      where: { cohortId },
      _sum: {
        impactScore: true,
      },
      _avg: {
        impactScore: true,
      },
      _count: true,
    });

    return NextResponse.json({
      events,
      impactByMilestone,
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}
