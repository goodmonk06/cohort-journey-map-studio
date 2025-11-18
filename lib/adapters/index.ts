/**
 * Adapter registry and exports
 */

export * from './types';
export * from './notification.adapter';
export * from './analytics.adapter';
export * from './ai-recommendation.adapter';

import { INotificationAdapter, IAnalyticsAdapter, IAIRecommendationAdapter } from './types';
import { notificationAdapter } from './notification.adapter';
import { analyticsAdapter } from './analytics.adapter';
import { aiRecommendationAdapter } from './ai-recommendation.adapter';

/**
 * Adapter registry for dependency injection
 */
class AdapterRegistry {
  private _notification: INotificationAdapter = notificationAdapter;
  private _analytics: IAnalyticsAdapter = analyticsAdapter;
  private _aiRecommendation: IAIRecommendationAdapter = aiRecommendationAdapter;

  get notification(): INotificationAdapter {
    return this._notification;
  }

  get analytics(): IAnalyticsAdapter {
    return this._analytics;
  }

  get aiRecommendation(): IAIRecommendationAdapter {
    return this._aiRecommendation;
  }

  /**
   * Override adapters for testing or custom implementations
   */
  setNotification(adapter: INotificationAdapter): void {
    this._notification = adapter;
  }

  setAnalytics(adapter: IAnalyticsAdapter): void {
    this._analytics = adapter;
  }

  setAIRecommendation(adapter: IAIRecommendationAdapter): void {
    this._aiRecommendation = adapter;
  }
}

export const adapters = new AdapterRegistry();
