/**
 * Domain event definitions
 */

export interface DomainEvent<T = Record<string, unknown>> {
  eventType: string;
  eventId: string;
  timestamp: Date;
  payload: T;
  metadata?: Record<string, unknown>;
}

// Cohort Events
export interface CohortCreatedEvent extends DomainEvent<{
  cohortId: string;
  cohortKey: string;
  cohortName: string;
  communityId: string;
  startDate: Date;
}> {
  eventType: 'cohort.created';
}

export interface CohortStatusChangedEvent extends DomainEvent<{
  cohortId: string;
  cohortKey: string;
  oldStatus: string;
  newStatus: string;
}> {
  eventType: 'cohort.status_changed';
}

export interface CohortCompletedEvent extends DomainEvent<{
  cohortId: string;
  cohortKey: string;
  duration Days: number;
  totalMembers: number;
  totalMilestones: number;
  totalEvents: number;
  avgImpactScore: number;
}> {
  eventType: 'cohort.completed';
}

// Member Events
export interface MemberJoinedEvent extends DomainEvent<{
  cohortId: string;
  cohortMemberId: string;
  memberId: string;
  role: string;
}> {
  eventType: 'member.joined';
}

export interface MemberLeftEvent extends DomainEvent<{
  cohortId: string;
  cohortMemberId: string;
  memberId: string;
  reason?: string;
}> {
  eventType: 'member.left';
}

// Milestone Events
export interface MilestoneCreatedEvent extends DomainEvent<{
  cohortId: string;
  milestoneId: string;
  title: string;
  orderIndex: number;
  targetDate?: Date;
}> {
  eventType: 'milestone.created';
}

export interface MilestoneReachedEvent extends DomainEvent<{
  cohortId: string;
  milestoneId: string;
  title: string;
  completedDate: Date;
  daysFromTarget?: number;
}> {
  eventType: 'milestone.reached';
}

export interface MilestoneDelayedEvent extends DomainEvent<{
  cohortId: string;
  milestoneId: string;
  title: string;
  targetDate: Date;
  daysOverdue: number;
}> {
  eventType: 'milestone.delayed';
}

// Event Annotation Events
export interface EventAnnotatedEvent extends DomainEvent<{
  cohortId: string;
  eventId: string;
  eventType: string;
  impactScore: number;
  milestoneId?: string;
}> {
  eventType: 'event.annotated';
}

export interface ImpactThresholdCrossedEvent extends DomainEvent<{
  cohortId: string;
  threshold: number;
  direction: 'up' | 'down';
  currentImpact: number;
  previousImpact: number;
}> {
  eventType: 'impact.threshold_crossed';
}

// Insight Events
export interface InsightGeneratedEvent extends DomainEvent<{
  cohortId: string;
  insightId: string;
  insightType: string;
  priority: string;
  title: string;
}> {
  eventType: 'insight.generated';
}

// Type union for all domain events
export type AnyDomainEvent =
  | CohortCreatedEvent
  | CohortStatusChangedEvent
  | CohortCompletedEvent
  | MemberJoinedEvent
  | MemberLeftEvent
  | MilestoneCreatedEvent
  | MilestoneReachedEvent
  | MilestoneDelayedEvent
  | EventAnnotatedEvent
  | ImpactThresholdCrossedEvent
  | InsightGeneratedEvent;

/**
 * Event handler function type
 */
export type EventHandler<T extends DomainEvent = AnyDomainEvent> = (event: T) => Promise<void> | void;
