import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

type Params = Promise<{ id: string }>;

const reorderSchema = z.object({
  milestoneOrders: z.array(
    z.object({
      id: z.string(),
      orderIndex: z.number().int().min(0),
    })
  ),
});

// POST /api/cohorts/[id]/milestones/reorder - Reorder milestones
export async function POST(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id: cohortId } = await params;

  try {
    const body = await request.json();
    const { milestoneOrders } = reorderSchema.parse(body);

    // Update all milestones in a transaction
    await prisma.$transaction(
      milestoneOrders.map(({ id, orderIndex }) =>
        prisma.journeyMilestone.update({
          where: { id, cohortId },
          data: { orderIndex },
        })
      )
    );

    const updatedMilestones = await prisma.journeyMilestone.findMany({
      where: { cohortId },
      orderBy: { orderIndex: 'asc' },
    });

    return NextResponse.json(updatedMilestones);
  } catch (error) {
    console.error('Error reordering milestones:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to reorder milestones' },
      { status: 500 }
    );
  }
}
