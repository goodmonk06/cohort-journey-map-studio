/**
 * Built-in event handlers
 */

import { adapters } from '../adapters';
import { logger } from '../logger';
import {
  CohortCreatedEvent,
  MemberJoinedEvent,
  MilestoneReachedEvent,
  ImpactThresholdCrossedEvent,
} from './types';

/**
 * Send notification when a cohort is created
 */
export async function onCohortCreated(event: CohortCreatedEvent): Promise<void> {
  logger.info('Handling cohort created event', { cohortId: event.payload.cohortId });

  // Track analytics
  await adapters.analytics.track({
    name: 'cohort_created',
    properties: {
      cohortId: event.payload.cohortId,
      cohortKey: event.payload.cohortKey,
      cohortName: event.payload.cohortName,
      communityId: event.payload.communityId,
    },
  });

  // TODO: Send notifications to community admins
  // await adapters.notification.send({
  //   recipientId: 'admin-user-id',
  //   title: 'New Cohort Created',
  //   message: `Cohort "${event.payload.cohortName}" has been created`,
  //   type: 'info',
  // });
}

/**
 * Send notification when a member joins
 */
export async function onMemberJoined(event: MemberJoinedEvent): Promise<void> {
  logger.info('Handling member joined event', {
    cohortId: event.payload.cohortId,
    memberId: event.payload.memberId,
  });

  await adapters.analytics.track({
    name: 'member_joined_cohort',
    userId: event.payload.memberId,
    properties: {
      cohortId: event.payload.cohortId,
      role: event.payload.role,
    },
  });

  // Send welcome notification
  await adapters.notification.send({
    recipientId: event.payload.memberId,
    title: 'Welcome to the Cohort',
    message: 'You have successfully joined the cohort journey',
    type: 'success',
  });
}

/**
 * Celebrate milestone achievement
 */
export async function onMilestoneReached(event: MilestoneReachedEvent): Promise<void> {
  logger.info('Handling milestone reached event', {
    cohortId: event.payload.cohortId,
    milestoneId: event.payload.milestoneId,
  });

  await adapters.analytics.track({
    name: 'milestone_reached',
    properties: {
      cohortId: event.payload.cohortId,
      milestoneId: event.payload.milestoneId,
      title: event.payload.title,
      daysFromTarget: event.payload.daysFromTarget,
    },
  });

  // TODO: Notify cohort members of milestone achievement
}

/**
 * Alert on significant impact changes
 */
export async function onImpactThresholdCrossed(
  event: ImpactThresholdCrossedEvent
): Promise<void> {
  logger.warn('Impact threshold crossed', {
    cohortId: event.payload.cohortId,
    direction: event.payload.direction,
    currentImpact: event.payload.currentImpact,
  });

  if (event.payload.direction === 'down') {
    // Generate AI recommendations for intervention
    const recommendations = await adapters.aiRecommendation.getRecommendations(
      event.payload.cohortId,
      { reason: 'impact_threshold_crossed' }
    );

    logger.info('AI recommendations generated', {
      cohortId: event.payload.cohortId,
      count: recommendations.length,
    });

    // TODO: Create JourneyInsight records from recommendations
  }
}

/**
 * Log all events for debugging
 */
export async function logAllEvents(event: { eventType: string; eventId: string }): Promise<void> {
  logger.debug('Domain event fired', {
    eventType: event.eventType,
    eventId: event.eventId,
  });
}
