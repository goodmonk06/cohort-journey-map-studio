/**
 * Event system exports and initialization
 */

export * from './types';
export * from './event-bus';
export * from './handlers';

import { eventBus } from './event-bus';
import {
  onCohortCreated,
  onMemberJoined,
  onMilestoneReached,
  onImpactThresholdCrossed,
  logAllEvents,
} from './handlers';

/**
 * Register default event handlers
 */
export function registerDefaultHandlers(): void {
  // Register specific handlers
  eventBus.on('cohort.created', onCohortCreated);
  eventBus.on('member.joined', onMemberJoined);
  eventBus.on('milestone.reached', onMilestoneReached);
  eventBus.on('impact.threshold_crossed', onImpactThresholdCrossed);

  // Register global logger (only in debug mode)
  if (process.env.LOG_LEVEL === 'debug') {
    eventBus.onAny(logAllEvents);
  }
}

// Auto-register handlers
registerDefaultHandlers();
