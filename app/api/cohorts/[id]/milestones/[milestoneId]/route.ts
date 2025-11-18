import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { updateMilestoneSchema } from '@/lib/validations';

type Params = Promise<{ id: string; milestoneId: string }>;

// PATCH /api/cohorts/[id]/milestones/[milestoneId] - Update a milestone
export async function PATCH(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { milestoneId } = await params;

  try {
    const body = await request.json();
    const validatedData = updateMilestoneSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (validatedData.title) updateData.title = validatedData.title;
    if (validatedData.descriptionMarkdown !== undefined) {
      updateData.descriptionMarkdown = validatedData.descriptionMarkdown;
    }
    if (validatedData.targetDate !== undefined) {
      updateData.targetDate = validatedData.targetDate ? new Date(validatedData.targetDate) : null;
    }
    if (validatedData.tagsJson !== undefined) {
      updateData.tagsJson = validatedData.tagsJson;
    }
    if (validatedData.orderIndex !== undefined) {
      updateData.orderIndex = validatedData.orderIndex;
    }

    const milestone = await prisma.journeyMilestone.update({
      where: { id: milestoneId },
      data: updateData,
    });

    return NextResponse.json(milestone);
  } catch (error) {
    console.error('Error updating milestone:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update milestone' },
      { status: 500 }
    );
  }
}

// DELETE /api/cohorts/[id]/milestones/[milestoneId] - Delete a milestone
export async function DELETE(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { milestoneId } = await params;

  try {
    await prisma.journeyMilestone.delete({
      where: { id: milestoneId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting milestone:', error);
    return NextResponse.json(
      { error: 'Failed to delete milestone' },
      { status: 500 }
    );
  }
}
