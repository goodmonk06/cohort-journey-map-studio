import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { updateCohortSchema } from '@/lib/validations';

type Params = Promise<{ id: string }>;

// GET /api/cohorts/[id] - Get a single cohort with all details
export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id } = await params;

  try {
    const cohort = await prisma.cohort.findUnique({
      where: { id },
      include: {
        members: {
          orderBy: { joinedAt: 'asc' },
        },
        milestones: {
          orderBy: { orderIndex: 'asc' },
          include: {
            eventAnnotations: {
              orderBy: { ts: 'asc' },
            },
          },
        },
        eventAnnotations: {
          orderBy: { ts: 'asc' },
        },
      },
    });

    if (!cohort) {
      return NextResponse.json(
        { error: 'Cohort not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(cohort);
  } catch (error) {
    console.error('Error fetching cohort:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cohort' },
      { status: 500 }
    );
  }
}

// PATCH /api/cohorts/[id] - Update a cohort
export async function PATCH(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const validatedData = updateCohortSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (validatedData.name) updateData.name = validatedData.name;
    if (validatedData.descriptionMarkdown !== undefined) {
      updateData.descriptionMarkdown = validatedData.descriptionMarkdown;
    }
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.endDate !== undefined) {
      updateData.endDate = validatedData.endDate ? new Date(validatedData.endDate) : null;
    }

    const cohort = await prisma.cohort.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(cohort);
  } catch (error) {
    console.error('Error updating cohort:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update cohort' },
      { status: 500 }
    );
  }
}

// DELETE /api/cohorts/[id] - Delete a cohort
export async function DELETE(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id } = await params;

  try {
    await prisma.cohort.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting cohort:', error);
    return NextResponse.json(
      { error: 'Failed to delete cohort' },
      { status: 500 }
    );
  }
}
