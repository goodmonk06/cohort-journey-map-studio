import { eventBus } from '../lib/events/event-bus';
import { CohortCreatedEvent, MemberJoinedEvent } from '../lib/events/types';

describe('Event Bus', () => {
  beforeEach(() => {
    eventBus.clear();
  });

  test('should register and emit specific event type', async () => {
    const handler = jest.fn();

    eventBus.on('cohort.created', handler);

    const event: CohortCreatedEvent = {
      eventType: 'cohort.created',
      eventId: 'test-1',
      timestamp: new Date(),
      payload: {
        cohortId: 'cohort-123',
        cohortKey: 'test-key',
        cohortName: 'Test Cohort',
        communityId: 'community-1',
        startDate: new Date(),
      },
    };

    await eventBus.emit(event);

    expect(handler).toHaveBeenCalledWith(event);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test('should register global handlers', async () => {
    const globalHandler = jest.fn();

    eventBus.onAny(globalHandler);

    const event: MemberJoinedEvent = {
      eventType: 'member.joined',
      eventId: 'test-2',
      timestamp: new Date(),
      payload: {
        cohortId: 'cohort-123',
        cohortMemberId: 'cm-456',
        memberId: 'user-789',
        role: 'PARTICIPANT',
      },
    };

    await eventBus.emit(event);

    expect(globalHandler).toHaveBeenCalledWith(event);
  });

  test('should handle multiple handlers for same event', async () => {
    const handler1 = jest.fn();
    const handler2 = jest.fn();

    eventBus.on('cohort.created', handler1);
    eventBus.on('cohort.created', handler2);

    const event: CohortCreatedEvent = {
      eventType: 'cohort.created',
      eventId: 'test-3',
      timestamp: new Date(),
      payload: {
        cohortId: 'cohort-123',
        cohortKey: 'test-key',
        cohortName: 'Test Cohort',
        communityId: 'community-1',
        startDate: new Date(),
      },
    };

    await eventBus.emit(event);

    expect(handler1).toHaveBeenCalled();
    expect(handler2).toHaveBeenCalled();
  });

  test('should unregister handlers', async () => {
    const handler = jest.fn();

    eventBus.on('cohort.created', handler);
    eventBus.off('cohort.created', handler);

    const event: CohortCreatedEvent = {
      eventType: 'cohort.created',
      eventId: 'test-4',
      timestamp: new Date(),
      payload: {
        cohortId: 'cohort-123',
        cohortKey: 'test-key',
        cohortName: 'Test Cohort',
        communityId: 'community-1',
        startDate: new Date(),
      },
    };

    await eventBus.emit(event);

    expect(handler).not.toHaveBeenCalled();
  });

  test('should handle errors in handlers gracefully', async () => {
    const failingHandler = jest.fn().mockRejectedValue(new Error('Handler error'));
    const successHandler = jest.fn();

    eventBus.on('cohort.created', failingHandler);
    eventBus.on('cohort.created', successHandler);

    const event: CohortCreatedEvent = {
      eventType: 'cohort.created',
      eventId: 'test-5',
      timestamp: new Date(),
      payload: {
        cohortId: 'cohort-123',
        cohortKey: 'test-key',
        cohortName: 'Test Cohort',
        communityId: 'community-1',
        startDate: new Date(),
      },
    };

    // Should not throw
    await expect(eventBus.emit(event)).resolves.not.toThrow();

    // Both handlers should be called
    expect(failingHandler).toHaveBeenCalled();
    expect(successHandler).toHaveBeenCalled();
  });

  test('should report handler count', () => {
    const handler1 = jest.fn();
    const handler2 = jest.fn();

    eventBus.on('cohort.created', handler1);
    eventBus.on('member.joined', handler2);

    expect(eventBus.getHandlerCount('cohort.created')).toBe(1);
    expect(eventBus.getHandlerCount('member.joined')).toBe(1);
  });
});
