import { InMemoryNotificationAdapter } from '../lib/adapters/notification.adapter';
import { InMemoryAnalyticsAdapter } from '../lib/adapters/analytics.adapter';
import { StubAIRecommendationAdapter } from '../lib/adapters/ai-recommendation.adapter';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Notification Adapter', () => {
  let adapter: InMemoryNotificationAdapter;

  beforeEach(() => {
    adapter = new InMemoryNotificationAdapter();
  });

  test('should send notification', async () => {
    await adapter.send({
      recipientId: 'user-123',
      title: 'Test',
      message: 'Test message',
      type: 'info',
    });

    expect(adapter.getSentCount()).toBe(1);
  });

  test('should send bulk notifications', async () => {
    const notifications = [
      { recipientId: 'user-1', title: 'Test 1', message: 'Msg 1', type: 'info' as const },
      { recipientId: 'user-2', title: 'Test 2', message: 'Msg 2', type: 'success' as const },
    ];

    await adapter.sendBulk(notifications);

    expect(adapter.getSentCount()).toBe(2);
  });

  test('should clear notifications', () => {
    adapter.clear();
    expect(adapter.getSentCount()).toBe(0);
  });
});

describe('Analytics Adapter', () => {
  let adapter: InMemoryAnalyticsAdapter;

  beforeEach(() => {
    adapter = new InMemoryAnalyticsAdapter();
  });

  test('should track events', async () => {
    await adapter.track({
      name: 'test_event',
      properties: { foo: 'bar' },
    });

    expect(adapter.getEventCount()).toBe(1);
  });

  test('should identify users', async () => {
    await adapter.identify('user-123', { name: 'John Doe' });
    // No error thrown
  });

  test('should track page views', async () => {
    await adapter.page('user-123', 'home', { referrer: 'google' });
    expect(adapter.getEventCount()).toBe(1);

    const events = adapter.getEvents();
    expect(events[0].name).toContain('page_viewed');
  });
});

describe('AI Recommendation Adapter', () => {
  let adapter: StubAIRecommendationAdapter;
  let testCohortId: string;

  beforeAll(async () => {
    // Create a test cohort
    const cohort = await prisma.cohort.create({
      data: {
        communityId: 'test-community',
        key: 'test-ai-cohort',
        name: 'AI Test Cohort',
        startDate: new Date(),
      },
    });
    testCohortId = cohort.id;
  });

  afterAll(async () => {
    await prisma.cohort.delete({ where: { id: testCohortId } });
    await prisma.$disconnect();
  });

  beforeEach(() => {
    adapter = new StubAIRecommendationAdapter();
  });

  test('should generate recommendations', async () => {
    const recommendations = await adapter.getRecommendations(testCohortId);

    expect(Array.isArray(recommendations)).toBe(true);
    // Should suggest logging events for new cohort
    expect(recommendations.length).toBeGreaterThan(0);
  });

  test('should analyze cohort health', async () => {
    const health = await adapter.analyzeHealth(testCohortId);

    expect(health).toHaveProperty('score');
    expect(health).toHaveProperty('risks');
    expect(health).toHaveProperty('opportunities');
    expect(typeof health.score).toBe('number');
    expect(health.score).toBeGreaterThanOrEqual(0);
    expect(health.score).toBeLessThanOrEqual(100);
  });

  test('should generate insights', async () => {
    const insights = await adapter.generateInsights(testCohortId);

    expect(insights).toHaveProperty('patterns');
    expect(insights).toHaveProperty('predictions');
    expect(insights).toHaveProperty('recommendations');
    expect(Array.isArray(insights.patterns)).toBe(true);
  });
});
