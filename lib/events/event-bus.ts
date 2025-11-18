/**
 * In-memory event bus for domain events
 */

import { DomainEvent, EventHandler, AnyDomainEvent } from './types';
import { logger } from '../logger';
import { metrics } from '../metrics';

class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();
  private globalHandlers: EventHandler[] = [];

  /**
   * Subscribe to a specific event type
   */
  on<T extends AnyDomainEvent>(eventType: T['eventType'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler as EventHandler);
    this.handlers.set(eventType, handlers);

    logger.debug('Event handler registered', { eventType });
  }

  /**
   * Subscribe to all events
   */
  onAny(handler: EventHandler): void {
    this.globalHandlers.push(handler);
    logger.debug('Global event handler registered');
  }

  /**
   * Unsubscribe from an event type
   */
  off(eventType: string, handler: EventHandler): void {
    const handlers = this.handlers.get(eventType);
    if (!handlers) return;

    const index = handlers.indexOf(handler);
    if (index > -1) {
      handlers.splice(index, 1);
      this.handlers.set(eventType, handlers);
      logger.debug('Event handler unregistered', { eventType });
    }
  }

  /**
   * Emit an event to all subscribers
   */
  async emit<T extends DomainEvent>(event: T): Promise<void> {
    const start = Date.now();

    try {
      logger.info('Event emitted', {
        eventType: event.eventType,
        eventId: event.eventId,
      });

      // Get handlers for this specific event type
      const handlers = this.handlers.get(event.eventType) || [];

      // Combine with global handlers
      const allHandlers = [...handlers, ...this.globalHandlers];

      // Execute all handlers
      await Promise.all(
        allHandlers.map(async handler => {
          try {
            await handler(event);
          } catch (error) {
            logger.error('Event handler error', error, {
              eventType: event.eventType,
              eventId: event.eventId,
            });
            metrics.increment('event_handler_errors', { eventType: event.eventType });
          }
        })
      );

      const duration = Date.now() - start;
      metrics.histogram('event_processing_duration_ms', duration, {
        eventType: event.eventType,
      });
      metrics.increment('events_processed', { eventType: event.eventType });
    } catch (error) {
      logger.error('Event emission error', error, {
        eventType: event.eventType,
      });
      throw error;
    }
  }

  /**
   * Clear all handlers (mainly for testing)
   */
  clear(): void {
    this.handlers.clear();
    this.globalHandlers = [];
    logger.debug('Event bus cleared');
  }

  /**
   * Get registered handler count for debugging
   */
  getHandlerCount(eventType?: string): number {
    if (eventType) {
      return (this.handlers.get(eventType) || []).length;
    }
    let total = this.globalHandlers.length;
    for (const handlers of this.handlers.values()) {
      total += handlers.length;
    }
    return total;
  }
}

export const eventBus = new EventBus();
