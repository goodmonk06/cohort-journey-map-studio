/**
 * Notification adapter implementation
 */

import { INotificationAdapter, NotificationPayload } from './types';
import { logger } from '../logger';

/**
 * In-memory stub implementation of notification adapter
 * Replace with real implementation (e.g., SendGrid, Twilio, etc.)
 */
export class InMemoryNotificationAdapter implements INotificationAdapter {
  private sentNotifications: Map<string, NotificationPayload> = new Map();

  async send(payload: NotificationPayload): Promise<void> {
    const notificationId = `notif-${Date.now()}-${Math.random()}`;
    this.sentNotifications.set(notificationId, payload);

    logger.info('Notification sent', {
      notificationId,
      recipientId: payload.recipientId,
      type: payload.type,
      title: payload.title,
    });

    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  async sendBulk(payloads: NotificationPayload[]): Promise<void> {
    logger.info('Sending bulk notifications', { count: payloads.length });

    await Promise.all(payloads.map(payload => this.send(payload)));
  }

  async getStatus(notificationId: string): Promise<'sent' | 'delivered' | 'failed'> {
    const exists = this.sentNotifications.has(notificationId);
    return exists ? 'delivered' : 'failed';
  }

  // Helper for testing
  getSentCount(): number {
    return this.sentNotifications.size;
  }

  clear(): void {
    this.sentNotifications.clear();
  }
}

// Singleton instance
export const notificationAdapter = new InMemoryNotificationAdapter();
