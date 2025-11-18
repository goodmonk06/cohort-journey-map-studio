import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Impact Aggregation', () => {
  let testCohortId: string;
  let testMilestoneId: string;

  beforeAll(async () => {
    // Create a test cohort
    const cohort = await prisma.cohort.create({
      data: {
        communityId: 'test-community',
        key: 'test-cohort-impact',
        name: 'Test Cohort for Impact',
        startDate: new Date(),
      },
    });
    testCohortId = cohort.id;

    // Create a test milestone
    const milestone = await prisma.journeyMilestone.create({
      data: {
        cohortId: testCohortId,
        orderIndex: 0,
        title: 'Test Milestone',
      },
    });
    testMilestoneId = milestone.id;
  });

  afterAll(async () => {
    // Clean up
    await prisma.journeyEventAnnotation.deleteMany({
      where: { cohortId: testCohortId },
    });
    await prisma.journeyMilestone.deleteMany({
      where: { cohortId: testCohortId },
    });
    await prisma.cohort.delete({
      where: { id: testCohortId },
    });
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clear events before each test
    await prisma.journeyEventAnnotation.deleteMany({
      where: { cohortId: testCohortId },
    });
  });

  test('should calculate total impact score for a cohort', async () => {
    // Create events with various impact scores
    await prisma.journeyEventAnnotation.createMany({
      data: [
        {
          cohortId: testCohortId,
          eventType: 'SESSION',
          summaryMarkdown: 'Positive event',
          impactScore: 3,
        },
        {
          cohortId: testCohortId,
          eventType: 'CONFLICT',
          summaryMarkdown: 'Negative event',
          impactScore: -2,
        },
        {
          cohortId: testCohortId,
          eventType: 'CELEBRATION',
          summaryMarkdown: 'Very positive event',
          impactScore: 5,
        },
      ],
    });

    const aggregation = await prisma.journeyEventAnnotation.aggregate({
      where: { cohortId: testCohortId },
      _sum: { impactScore: true },
      _avg: { impactScore: true },
      _count: true,
    });

    expect(aggregation._sum.impactScore).toBe(6); // 3 - 2 + 5
    expect(aggregation._avg.impactScore).toBe(2); // 6 / 3
    expect(aggregation._count).toBe(3);
  });

  test('should calculate impact by milestone', async () => {
    // Create events for the milestone
    await prisma.journeyEventAnnotation.createMany({
      data: [
        {
          cohortId: testCohortId,
          milestoneId: testMilestoneId,
          eventType: 'SESSION',
          summaryMarkdown: 'Event 1',
          impactScore: 4,
        },
        {
          cohortId: testCohortId,
          milestoneId: testMilestoneId,
          eventType: 'SESSION',
          summaryMarkdown: 'Event 2',
          impactScore: 2,
        },
        {
          cohortId: testCohortId,
          milestoneId: null, // Unassigned event
          eventType: 'OTHER',
          summaryMarkdown: 'Unassigned event',
          impactScore: 3,
        },
      ],
    });

    const impactByMilestone = await prisma.journeyEventAnnotation.groupBy({
      by: ['milestoneId'],
      where: { cohortId: testCohortId },
      _sum: { impactScore: true },
      _avg: { impactScore: true },
      _count: true,
    });

    // Find the milestone group
    const milestoneGroup = impactByMilestone.find(
      (g) => g.milestoneId === testMilestoneId
    );
    const unassignedGroup = impactByMilestone.find((g) => g.milestoneId === null);

    expect(milestoneGroup).toBeDefined();
    expect(milestoneGroup?._sum.impactScore).toBe(6); // 4 + 2
    expect(milestoneGroup?._avg.impactScore).toBe(3); // 6 / 2
    expect(milestoneGroup?._count).toBe(2);

    expect(unassignedGroup).toBeDefined();
    expect(unassignedGroup?._sum.impactScore).toBe(3);
    expect(unassignedGroup?._count).toBe(1);
  });

  test('should filter events by event type', async () => {
    await prisma.journeyEventAnnotation.createMany({
      data: [
        {
          cohortId: testCohortId,
          eventType: 'CELEBRATION',
          summaryMarkdown: 'Celebration 1',
          impactScore: 5,
        },
        {
          cohortId: testCohortId,
          eventType: 'CELEBRATION',
          summaryMarkdown: 'Celebration 2',
          impactScore: 4,
        },
        {
          cohortId: testCohortId,
          eventType: 'CONFLICT',
          summaryMarkdown: 'Conflict',
          impactScore: -3,
        },
      ],
    });

    const celebrationImpact = await prisma.journeyEventAnnotation.aggregate({
      where: {
        cohortId: testCohortId,
        eventType: 'CELEBRATION',
      },
      _sum: { impactScore: true },
      _count: true,
    });

    expect(celebrationImpact._sum.impactScore).toBe(9); // 5 + 4
    expect(celebrationImpact._count).toBe(2);
  });

  test('should handle negative impact scores correctly', async () => {
    await prisma.journeyEventAnnotation.createMany({
      data: [
        {
          cohortId: testCohortId,
          eventType: 'CONFLICT',
          summaryMarkdown: 'Major conflict',
          impactScore: -5,
        },
        {
          cohortId: testCohortId,
          eventType: 'CONFLICT',
          summaryMarkdown: 'Minor tension',
          impactScore: -2,
        },
      ],
    });

    const aggregation = await prisma.journeyEventAnnotation.aggregate({
      where: { cohortId: testCohortId },
      _sum: { impactScore: true },
      _avg: { impactScore: true },
      _min: { impactScore: true },
      _max: { impactScore: true },
    });

    expect(aggregation._sum.impactScore).toBe(-7);
    expect(aggregation._avg.impactScore).toBe(-3.5);
    expect(aggregation._min.impactScore).toBe(-5);
    expect(aggregation._max.impactScore).toBe(-2);
  });

  test('should sort events chronologically', async () => {
    const now = new Date();
    await prisma.journeyEventAnnotation.createMany({
      data: [
        {
          cohortId: testCohortId,
          eventType: 'SESSION',
          summaryMarkdown: 'Third event',
          impactScore: 3,
          ts: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        },
        {
          cohortId: testCohortId,
          eventType: 'SESSION',
          summaryMarkdown: 'First event',
          impactScore: 1,
          ts: now,
        },
        {
          cohortId: testCohortId,
          eventType: 'SESSION',
          summaryMarkdown: 'Second event',
          impactScore: 2,
          ts: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    const events = await prisma.journeyEventAnnotation.findMany({
      where: { cohortId: testCohortId },
      orderBy: { ts: 'asc' },
    });

    expect(events).toHaveLength(3);
    expect(events[0].summaryMarkdown).toBe('First event');
    expect(events[1].summaryMarkdown).toBe('Second event');
    expect(events[2].summaryMarkdown).toBe('Third event');
  });
});
