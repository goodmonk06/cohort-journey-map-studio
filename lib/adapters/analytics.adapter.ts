/**
 * Analytics adapter implementation
 */

import { IAnalyticsAdapter, AnalyticsEvent } from './types';
import { logger } from '../logger';

/**
 * In-memory stub implementation of analytics adapter
 * Replace with real implementation (e.g., Segment, Mixpanel, PostHog, etc.)
 */
export class InMemoryAnalyticsAdapter implements IAnalyticsAdapter {
  private events: AnalyticsEvent[] = [];
  private identities: Map<string, Record<string, unknown>> = new Map();

  async track(event: AnalyticsEvent): Promise<void> {
    const enrichedEvent = {
      ...event,
      timestamp: event.timestamp || new Date(),
    };

    this.events.push(enrichedEvent);

    logger.debug('Analytics event tracked', {
      name: event.name,
      userId: event.userId,
      properties: event.properties,
    });
  }

  async identify(userId: string, traits: Record<string, unknown>): Promise<void> {
    const existing = this.identities.get(userId) || {};
    this.identities.set(userId, { ...existing, ...traits });

    logger.debug('User identified', { userId, traits });
  }

  async page(
    userId: string,
    pageName: string,
    properties?: Record<string, unknown>
  ): Promise<void> {
    await this.track({
      name: `page_viewed_${pageName}`,
      userId,
      properties: { pageName, ...properties },
    });
  }

  // Helper methods for testing/debugging
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  getEventCount(): number {
    return this.events.length;
  }

  clear(): void {
    this.events = [];
    this.identities.clear();
  }
}

// Singleton instance
export const analyticsAdapter = new InMemoryAnalyticsAdapter();
