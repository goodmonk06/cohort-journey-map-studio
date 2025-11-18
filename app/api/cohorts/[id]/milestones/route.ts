import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createMilestoneSchema } from '@/lib/validations';

type Params = Promise<{ id: string }>;

// POST /api/cohorts/[id]/milestones - Create a milestone
export async function POST(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id: cohortId } = await params;

  try {
    const body = await request.json();
    const validatedData = createMilestoneSchema.parse(body);

    const milestone = await prisma.journeyMilestone.create({
      data: {
        cohortId,
        title: validatedData.title,
        descriptionMarkdown: validatedData.descriptionMarkdown,
        targetDate: validatedData.targetDate ? new Date(validatedData.targetDate) : null,
        tagsJson: validatedData.tagsJson,
        orderIndex: validatedData.orderIndex,
      },
    });

    return NextResponse.json(milestone, { status: 201 });
  } catch (error) {
    console.error('Error creating milestone:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create milestone' },
      { status: 500 }
    );
  }
}
