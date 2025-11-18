/**
 * Adapter interface definitions for external system integrations
 */

export interface NotificationPayload {
  recipientId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  metadata?: Record<string, unknown>;
}

export interface INotificationAdapter {
  /**
   * Send a notification to a user
   */
  send(payload: NotificationPayload): Promise<void>;

  /**
   * Send bulk notifications
   */
  sendBulk(payloads: NotificationPayload[]): Promise<void>;

  /**
   * Check if notification was delivered
   */
  getStatus(notificationId: string): Promise<'sent' | 'delivered' | 'failed'>;
}

export interface AnalyticsEvent {
  name: string;
  properties: Record<string, unknown>;
  userId?: string;
  timestamp?: Date;
}

export interface IAnalyticsAdapter {
  /**
   * Track an analytics event
   */
  track(event: AnalyticsEvent): Promise<void>;

  /**
   * Identify a user
   */
  identify(userId: string, traits: Record<string, unknown>): Promise<void>;

  /**
   * Track a page view
   */
  page(userId: string, pageName: string, properties?: Record<string, unknown>): Promise<void>;
}

export interface AIRecommendation {
  type: 'milestone' | 'event' | 'intervention' | 'insight';
  title: string;
  description: string;
  confidence: number;
  reasoning?: string;
  suggestedData?: Record<string, unknown>;
}

export interface IAIRecommendationAdapter {
  /**
   * Get recommendations for a cohort's next steps
   */
  getRecommendations(cohortId: string, context?: Record<string, unknown>): Promise<AIRecommendation[]>;

  /**
   * Analyze cohort health and identify risks
   */
  analyzeHealth(cohortId: string): Promise<{
    score: number;
    risks: string[];
    opportunities: string[];
  }>;

  /**
   * Generate insights from journey data
   */
  generateInsights(cohortId: string): Promise<{
    patterns: string[];
    predictions: string[];
    recommendations: string[];
  }>;
}

export interface ExternalProfile {
  id: string;
  email?: string;
  name?: string;
  avatar?: string;
  metadata?: Record<string, unknown>;
}

export interface IExternalProfileAdapter {
  /**
   * Fetch profile data from external system
   */
  getProfile(userId: string): Promise<ExternalProfile | null>;

  /**
   * Fetch multiple profiles in batch
   */
  getProfiles(userIds: string[]): Promise<Map<string, ExternalProfile>>;

  /**
   * Sync profile updates
   */
  syncProfile(userId: string, updates: Partial<ExternalProfile>): Promise<void>;
}

export interface EventStreamMessage {
  eventType: string;
  eventId: string;
  timestamp: Date;
  payload: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface IEventStreamAdapter {
  /**
   * Publish an event to the stream
   */
  publish(message: EventStreamMessage): Promise<void>;

  /**
   * Publish multiple events
   */
  publishBatch(messages: EventStreamMessage[]): Promise<void>;

  /**
   * Subscribe to events
   */
  subscribe(eventTypes: string[], handler: (message: EventStreamMessage) => Promise<void>): void;
}
