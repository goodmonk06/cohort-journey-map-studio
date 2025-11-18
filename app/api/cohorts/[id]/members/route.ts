import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createCohortMemberSchema } from '@/lib/validations';

type Params = Promise<{ id: string }>;

// POST /api/cohorts/[id]/members - Add a member to a cohort
export async function POST(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id: cohortId } = await params;

  try {
    const body = await request.json();
    const validatedData = createCohortMemberSchema.parse(body);

    const member = await prisma.cohortMember.create({
      data: {
        cohortId,
        memberId: validatedData.memberId,
        role: validatedData.role,
        metaJson: validatedData.metaJson,
      },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error('Error adding member:', error);
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json(
        { error: 'Validation error', details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to add member' },
      { status: 500 }
    );
  }
}
