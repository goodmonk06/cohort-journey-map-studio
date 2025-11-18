import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Milestone Ordering', () => {
  let testCohortId: string;

  beforeAll(async () => {
    // Create a test cohort
    const cohort = await prisma.cohort.create({
      data: {
        communityId: 'test-community',
        key: 'test-cohort-ordering',
        name: 'Test Cohort for Ordering',
        startDate: new Date(),
      },
    });
    testCohortId = cohort.id;
  });

  afterAll(async () => {
    // Clean up
    await prisma.journeyMilestone.deleteMany({
      where: { cohortId: testCohortId },
    });
    await prisma.cohort.delete({
      where: { id: testCohortId },
    });
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clear milestones before each test
    await prisma.journeyMilestone.deleteMany({
      where: { cohortId: testCohortId },
    });
  });

  test('should create milestones with correct order indices', async () => {
    const milestones = await Promise.all([
      prisma.journeyMilestone.create({
        data: {
          cohortId: testCohortId,
          orderIndex: 0,
          title: 'First Milestone',
        },
      }),
      prisma.journeyMilestone.create({
        data: {
          cohortId: testCohortId,
          orderIndex: 1,
          title: 'Second Milestone',
        },
      }),
      prisma.journeyMilestone.create({
        data: {
          cohortId: testCohortId,
          orderIndex: 2,
          title: 'Third Milestone',
        },
      }),
    ]);

    expect(milestones[0].orderIndex).toBe(0);
    expect(milestones[1].orderIndex).toBe(1);
    expect(milestones[2].orderIndex).toBe(2);
  });

  test('should retrieve milestones in correct order', async () => {
    // Create milestones out of order
    await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 2,
        title: 'Third Milestone',
      },
    });
    await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 0,
        title: 'First Milestone',
      },
    });
    await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 1,
        title: 'Second Milestone',
      },
    });

    // Retrieve in order
    const orderedMilestones = await prisma.journeyMilestone.findMany({
      where: { cohortId: testCohortId },
      orderBy: { orderIndex: 'asc' },
    });

    expect(orderedMilestones).toHaveLength(3);
    expect(orderedMilestones[0].title).toBe('First Milestone');
    expect(orderedMilestones[1].title).toBe('Second Milestone');
    expect(orderedMilestones[2].title).toBe('Third Milestone');
  });

  test('should update milestone order indices', async () => {
    const milestone1 = await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 0,
        title: 'Milestone A',
      },
    });
    const milestone2 = await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 1,
        title: 'Milestone B',
      },
    });

    // Swap order
    await prisma.$transaction([
      prisma.journeyMilestone.update({
        where: { id: milestone1.id },
        data: { orderIndex: 1 },
      }),
      prisma.journeyMilestone.update({
        where: { id: milestone2.id },
        data: { orderIndex: 0 },
      }),
    ]);

    const orderedMilestones = await prisma.journeyMilestone.findMany({
      where: { cohortId: testCohortId },
      orderBy: { orderIndex: 'asc' },
    });

    expect(orderedMilestones[0].title).toBe('Milestone B');
    expect(orderedMilestones[1].title).toBe('Milestone A');
  });

  test('should maintain unique order indices within a cohort', async () => {
    await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 0,
        title: 'First',
      },
    });

    // Attempt to create another with same order index should fail due to unique constraint
    await expect(
      prisma.journeyMilestone.create({
        data: {
          cohortId: testCohortId,
          orderIndex: 0,
          title: 'Duplicate',
        },
      })
    ).rejects.toThrow();
  });
});
