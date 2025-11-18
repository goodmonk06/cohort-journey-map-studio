# Integration Recipes

This document provides practical examples for integrating the Cohort Journey Map Studio with other systems in your ecosystem.

## Table of Contents

1. [Authentication Integration](#authentication-integration)
2. [Notification Systems](#notification-systems)
3. [Analytics Platforms](#analytics-platforms)
4. [AI/ML Services](#aiml-services)
5. [Ritual Event Orchestrator](#ritual-event-orchestrator)
6. [Community Health Analytics](#community-health-analytics)
7. [Calendar Systems](#calendar-systems)
8. [Webhooks](#webhooks)

---

## Authentication Integration

### With NextAuth.js

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';

export const { auth, handlers } = NextAuth({
  // Your auth config
});

// app/api/cohorts/route.ts
import { auth } from '@/lib/auth';

export const GET = withErrorHandler(async (request) => {
  const session = await auth();

  if (!session?.user) {
    throw new UnauthorizedError();
  }

  // Filter cohorts by user's community
  const cohorts = await prisma.cohort.findMany({
    where: {
      communityId: session.user.communityId,
    },
  });

  return successResponse(cohorts);
});
```

### With Custom Auth Middleware

```typescript
// lib/middleware/auth.ts
export async function requireAuth(request: NextRequest) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');

  if (!token) {
    throw new UnauthorizedError();
  }

  const user = await verifyToken(token);
  return user;
}

// Use in routes
export const GET = withErrorHandler(async (request) => {
  const user = await requireAuth(request);
  // ... rest of logic
});
```

---

## Notification Systems

### Sendgrid Integration

```typescript
// lib/adapters/sendgrid.adapter.ts
import sgMail from '@sendgrid/mail';
import { INotificationAdapter, NotificationPayload } from './types';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export class SendGridNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    await sgMail.send({
      to: payload.recipientId, // Assumes recipientId is email
      from: process.env.FROM_EMAIL!,
      subject: payload.title,
      html: `<p>${payload.message}</p>`,
    });
  }

  async sendBulk(payloads: NotificationPayload[]): Promise<void> {
    await Promise.all(payloads.map(p => this.send(p)));
  }

  async getStatus(notificationId: string): Promise<'sent' | 'delivered' | 'failed'> {
    // Implement via SendGrid Events API
    return 'sent';
  }
}

// Register
import { adapters } from '@/lib/adapters';
adapters.setNotification(new SendGridNotificationAdapter());
```

### Twilio SMS Integration

```typescript
// lib/adapters/twilio.adapter.ts
import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export class TwilioNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    await client.messages.create({
      body: `${payload.title}: ${payload.message}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: payload.recipientId, // Phone number
    });
  }

  // ... rest of implementation
}
```

---

## Analytics Platforms

### Segment Integration

```typescript
// lib/adapters/segment.adapter.ts
import Analytics from 'analytics-node';
import { IAnalyticsAdapter, AnalyticsEvent } from './types';

const analytics = new Analytics(process.env.SEGMENT_WRITE_KEY!);

export class SegmentAnalyticsAdapter implements IAnalyticsAdapter {
  async track(event: AnalyticsEvent): Promise<void> {
    analytics.track({
      userId: event.userId,
      event: event.name,
      properties: event.properties,
      timestamp: event.timestamp,
    });
  }

  async identify(userId: string, traits: Record<string, unknown>): Promise<void> {
    analytics.identify({
      userId,
      traits,
    });
  }

  async page(
    userId: string,
    pageName: string,
    properties?: Record<string, unknown>
  ): Promise<void> {
    analytics.page({
      userId,
      name: pageName,
      properties,
    });
  }
}

// Register
adapters.setAnalytics(new SegmentAnalyticsAdapter());
```

### PostHog Integration

```typescript
// lib/adapters/posthog.adapter.ts
import { PostHog } from 'posthog-node';

const posthog = new PostHog(process.env.POSTHOG_API_KEY!, {
  host: process.env.POSTHOG_HOST,
});

export class PostHogAnalyticsAdapter implements IAnalyticsAdapter {
  async track(event: AnalyticsEvent): Promise<void> {
    posthog.capture({
      distinctId: event.userId || 'anonymous',
      event: event.name,
      properties: event.properties,
    });
  }

  // ... rest of implementation
}
```

---

## AI/ML Services

### OpenAI Integration

```typescript
// lib/adapters/openai-ai.adapter.ts
import OpenAI from 'openai';
import { IAIRecommendationAdapter, AIRecommendation } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class OpenAIRecommendationAdapter implements IAIRecommendationAdapter {
  async getRecommendations(
    cohortId: string,
    context?: Record<string, unknown>
  ): Promise<AIRecommendation[]> {
    // Fetch cohort data
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        milestones: true,
        eventAnnotations: { orderBy: { ts: 'desc' }, take: 20 },
      },
    });

    if (!cohort) return [];

    const prompt = `
      Analyze this cohort journey and provide 3-5 recommendations:

      Cohort: ${cohort.name}
      Duration: ${cohort.startDate} to ${cohort.endDate || 'ongoing'}
      Milestones: ${cohort.milestones.length}
      Recent events: ${cohort.eventAnnotations.map(e => `${e.eventType} (impact: ${e.impactScore})`).join(', ')}

      Provide actionable recommendations in JSON format.
    `;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const response = JSON.parse(completion.choices[0].message.content || '{}');

    return response.recommendations || [];
  }

  async analyzeHealth(cohortId: string) {
    // Similar implementation with different prompt
  }

  async generateInsights(cohortId: string) {
    // Similar implementation with different prompt
  }
}

// Register
adapters.setAIRecommendation(new OpenAIRecommendationAdapter());
```

### Anthropic Claude Integration

```typescript
// lib/adapters/anthropic-ai.adapter.ts
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export class AnthropicAIAdapter implements IAIRecommendationAdapter {
  async getRecommendations(
    cohortId: string,
    context?: Record<string, unknown>
  ): Promise<AIRecommendation[]> {
    const cohort = await fetchCohortData(cohortId);

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Analyze this cohort journey and provide recommendations: ${JSON.stringify(cohort)}`,
      }],
    });

    // Parse response and return recommendations
  }
}
```

---

## Ritual Event Orchestrator

Integrate with a ritual scheduling system:

```typescript
// lib/integrations/ritual-orchestrator.ts
import { eventBus } from '@/lib/events';

// When milestone is created, schedule ritual
eventBus.on('milestone.created', async (event) => {
  const milestone = await prisma.journeyMilestone.findUnique({
    where: { id: event.payload.milestoneId },
  });

  if (!milestone?.targetDate) return;

  // Call ritual orchestrator API
  await fetch(`${process.env.RITUAL_ORCHESTRATOR_URL}/api/rituals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cohortId: milestone.cohortId,
      milestoneId: milestone.id,
      title: milestone.title,
      scheduledDate: milestone.targetDate,
      type: 'milestone_celebration',
      metadata: {
        source: 'cohort-journey-map',
      },
    }),
  });
});

// When ritual completes, log as event
export async function handleRitualCompleted(ritualData: {
  cohortId: string;
  milestoneId?: string;
  participants: string[];
  feedback: { rating: number; impact: number }[];
}) {
  const avgImpact =
    ritualData.feedback.reduce((sum, f) => sum + f.impact, 0) /
    ritualData.feedback.length;

  await prisma.journeyEventAnnotation.create({
    data: {
      cohortId: ritualData.cohortId,
      milestoneId: ritualData.milestoneId,
      eventType: 'RITUAL',
      summaryMarkdown: `Ritual completed with ${ritualData.participants.length} participants`,
      impactScore: Math.round(avgImpact),
      metaJson: JSON.stringify(ritualData),
    },
  });
}
```

---

## Community Health Analytics

Feed journey data into health monitoring:

```typescript
// lib/integrations/health-analytics.ts
import { eventBus } from '@/lib/events';

// Calculate cohort health metrics
export async function calculateCohortHealth(cohortId: string) {
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    include: {
      members: true,
      milestones: true,
      eventAnnotations: true,
    },
  });

  if (!cohort) return null;

  const health = {
    cohortId,
    metrics: {
      memberRetention: calculateRetention(cohort.members),
      milestoneProgress: calculateProgress(cohort.milestones),
      impactTrend: calculateImpactTrend(cohort.eventAnnotations),
      participationScore: calculateParticipation(cohort.members),
    },
    risks: identifyRisks(cohort),
    opportunities: identifyOpportunities(cohort),
    timestamp: new Date(),
  };

  // Send to health analytics service
  await fetch(`${process.env.HEALTH_ANALYTICS_URL}/api/metrics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(health),
  });

  return health;
}

// Auto-calculate on significant events
eventBus.on('cohort.completed', async (event) => {
  await calculateCohortHealth(event.payload.cohortId);
});

eventBus.on('impact.threshold_crossed', async (event) => {
  await calculateCohortHealth(event.payload.cohortId);
});
```

---

## Calendar Systems

Sync milestones with calendar:

```typescript
// lib/integrations/calendar.ts
import { google } from 'googleapis';

const calendar = google.calendar('v3');

export async function syncMilestoneToCalendar(milestone: JourneyMilestone) {
  if (!milestone.targetDate) return;

  await calendar.events.insert({
    calendarId: process.env.GOOGLE_CALENDAR_ID,
    requestBody: {
      summary: milestone.title,
      description: milestone.descriptionMarkdown,
      start: {
        dateTime: milestone.targetDate.toISOString(),
      },
      end: {
        dateTime: new Date(milestone.targetDate.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      },
      extendedProperties: {
        private: {
          cohortId: milestone.cohortId,
          milestoneId: milestone.id,
        },
      },
    },
  });
}

// Auto-sync on milestone creation
eventBus.on('milestone.created', async (event) => {
  const milestone = await prisma.journeyMilestone.findUnique({
    where: { id: event.payload.milestoneId },
  });

  if (milestone) {
    await syncMilestoneToCalendar(milestone);
  }
});
```

---

## Webhooks

Send webhooks for important events:

```typescript
// lib/integrations/webhooks.ts
export async function sendWebhook(url: string, event: DomainEvent) {
  await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Cohort-Journey-Event': event.eventType,
      'X-Cohort-Journey-Signature': signPayload(event),
    },
    body: JSON.stringify(event),
  });
}

// Register webhook handler for all events
eventBus.onAny(async (event) => {
  const webhookUrls = await getWebhookUrls(); // From database or config

  await Promise.all(
    webhookUrls.map(url => sendWebhook(url, event))
  );
});

function signPayload(payload: unknown): string {
  const crypto = require('crypto');
  return crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET!)
    .update(JSON.stringify(payload))
    .digest('hex');
}
```

---

## Best Practices

1. **Use Environment Variables**: Store all API keys and URLs in `.env`
2. **Handle Errors Gracefully**: Don't let external service failures break core functionality
3. **Implement Retries**: Use exponential backoff for failed external calls
4. **Monitor Integration Health**: Track success/failure rates
5. **Version Your APIs**: When exposing webhooks, version them
6. **Validate Webhook Signatures**: Always verify incoming webhooks
7. **Use Feature Flags**: Toggle integrations on/off without code changes
8. **Document Rate Limits**: Be aware of external service limits
9. **Cache When Appropriate**: Don't make redundant external calls
10. **Test with Stubs**: Use stub adapters in development/testing

## Example: Complete Integration Setup

```typescript
// lib/setup-integrations.ts
import { adapters } from './adapters';
import { SendGridNotificationAdapter } from './adapters/sendgrid.adapter';
import { SegmentAnalyticsAdapter } from './adapters/segment.adapter';
import { OpenAIRecommendationAdapter } from './adapters/openai-ai.adapter';

export function setupIntegrations() {
  // Only setup in production
  if (process.env.NODE_ENV === 'production') {
    adapters.setNotification(new SendGridNotificationAdapter());
    adapters.setAnalytics(new SegmentAnalyticsAdapter());
    adapters.setAIRecommendation(new OpenAIRecommendationAdapter());
  }

  // Development uses stub adapters (default)
}

// Call in app startup
// app/layout.tsx
setupIntegrations();
```
