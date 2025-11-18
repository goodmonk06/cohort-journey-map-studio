/**
 * AI Recommendation adapter implementation
 */

import { IAIRecommendationAdapter, AIRecommendation } from './types';
import { logger } from '../logger';
import { prisma } from '../db';

/**
 * Stub implementation of AI recommendation adapter
 * Replace with real AI service (e.g., OpenAI, Anthropic, custom ML model)
 */
export class StubAIRecommendationAdapter implements IAIRecommendationAdapter {
  async getRecommendations(
    cohortId: string,
    context?: Record<string, unknown>
  ): Promise<AIRecommendation[]> {
    logger.info('Getting AI recommendations', { cohortId, context });

    // Fetch cohort data for context
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        milestones: true,
        eventAnnotations: { orderBy: { ts: 'desc' }, take: 10 },
      },
    });

    if (!cohort) {
      return [];
    }

    // Stub recommendations based on simple heuristics
    const recommendations: AIRecommendation[] = [];

    // If no recent events, suggest adding one
    const recentEvents = cohort.eventAnnotations.filter(
      e => e.ts > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );

    if (recentEvents.length === 0) {
      recommendations.push({
        type: 'event',
        title: 'Log recent cohort activities',
        description:
          'No events have been recorded in the past week. Consider documenting recent sessions, rituals, or important moments.',
        confidence: 0.8,
        reasoning: 'Consistent event logging improves journey tracking and future insights.',
      });
    }

    // If average impact is negative, suggest intervention
    const avgImpact =
      cohort.eventAnnotations.reduce((sum, e) => sum + e.impactScore, 0) /
      Math.max(cohort.eventAnnotations.length, 1);

    if (avgImpact < -1 && cohort.eventAnnotations.length > 3) {
      recommendations.push({
        type: 'intervention',
        title: 'Address declining cohort momentum',
        description:
          'The cohort is showing a negative impact trend. Consider scheduling a check-in session or celebration event.',
        confidence: 0.75,
        reasoning: 'Average impact score is below -1, suggesting challenges or low morale.',
        suggestedData: {
          eventType: 'CELEBRATION',
          impactScore: 3,
        },
      });
    }

    // If milestones are behind schedule
    const overdueMilestones = cohort.milestones.filter(
      m => m.targetDate && m.targetDate < new Date() && !m.completedDate
    );

    if (overdueMilestones.length > 0) {
      recommendations.push({
        type: 'milestone',
        title: 'Review overdue milestones',
        description: `${overdueMilestones.length} milestone(s) are past their target date. Consider adjusting timelines or prioritizing completion.`,
        confidence: 0.9,
        reasoning: 'Keeping milestones current maintains momentum and clarity.',
      });
    }

    return recommendations;
  }

  async analyzeHealth(cohortId: string): Promise<{
    score: number;
    risks: string[];
    opportunities: string[];
  }> {
    logger.info('Analyzing cohort health', { cohortId });

    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        members: true,
        milestones: true,
        eventAnnotations: true,
      },
    });

    if (!cohort) {
      return { score: 0, risks: [], opportunities: [] };
    }

    // Simple health score calculation
    let score = 50; // baseline

    // Factor 1: Recent activity
    const recentEvents = cohort.eventAnnotations.filter(
      e => e.ts > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    );
    score += Math.min(recentEvents.length * 5, 20);

    // Factor 2: Impact trend
    const avgImpact =
      cohort.eventAnnotations.reduce((sum, e) => sum + e.impactScore, 0) /
      Math.max(cohort.eventAnnotations.length, 1);
    score += avgImpact * 5;

    // Factor 3: Milestone progress
    const completedMilestones = cohort.milestones.filter(m => m.completedDate);
    const milestoneProgress =
      completedMilestones.length / Math.max(cohort.milestones.length, 1);
    score += milestoneProgress * 20;

    score = Math.max(0, Math.min(100, score));

    const risks: string[] = [];
    const opportunities: string[] = [];

    if (score < 40) {
      risks.push('Low cohort health score suggests intervention needed');
    }
    if (avgImpact < -1) {
      risks.push('Negative impact trend detected');
    }
    if (recentEvents.length === 0) {
      risks.push('No recent activity logged');
    }

    if (score > 70) {
      opportunities.push('Strong cohort momentum - consider showcasing success');
    }
    if (cohort.members.length > 10) {
      opportunities.push('Large cohort size enables peer learning groups');
    }

    return { score, risks, opportunities };
  }

  async generateInsights(cohortId: string): Promise<{
    patterns: string[];
    predictions: string[];
    recommendations: string[];
  }> {
    logger.info('Generating insights', { cohortId });

    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        eventAnnotations: { orderBy: { ts: 'asc' } },
      },
    });

    if (!cohort) {
      return { patterns: [], predictions: [], recommendations: [] };
    }

    const patterns: string[] = [];
    const predictions: string[] = [];
    const recommendations: string[] = [];

    // Detect conflict-to-celebration pattern
    let conflictFollowedByCelebration = 0;
    for (let i = 0; i < cohort.eventAnnotations.length - 1; i++) {
      if (
        cohort.eventAnnotations[i].eventType === 'CONFLICT' &&
        cohort.eventAnnotations[i + 1].eventType === 'CELEBRATION'
      ) {
        conflictFollowedByCelebration++;
      }
    }

    if (conflictFollowedByCelebration > 0) {
      patterns.push(
        `Conflict resolution pattern detected: ${conflictFollowedByCelebration} instance(s) of conflict followed by celebration`
      );
      recommendations.push('Continue creating safe spaces for conflict transformation');
    }

    // Trend analysis
    if (cohort.eventAnnotations.length >= 5) {
      const recent = cohort.eventAnnotations.slice(-3);
      const earlier = cohort.eventAnnotations.slice(0, 3);

      const recentAvg = recent.reduce((s, e) => s + e.impactScore, 0) / recent.length;
      const earlierAvg = earlier.reduce((s, e) => s + e.impactScore, 0) / earlier.length;

      if (recentAvg > earlierAvg + 1) {
        patterns.push('Upward impact trend detected');
        predictions.push('Cohort momentum likely to continue growing');
      } else if (recentAvg < earlierAvg - 1) {
        patterns.push('Declining impact trend detected');
        predictions.push('Cohort may benefit from re-energizing activities');
        recommendations.push('Schedule a celebration or milestone achievement event');
      }
    }

    return { patterns, predictions, recommendations };
  }
}

// Singleton instance
export const aiRecommendationAdapter = new StubAIRecommendationAdapter();
