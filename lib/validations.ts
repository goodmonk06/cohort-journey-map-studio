import { z } from 'zod';

export const createCohortSchema = z.object({
  communityId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
});

export const updateCohortSchema = z.object({
  name: z.string().min(1).optional(),
  descriptionMarkdown: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional().nullable(),
});

export const createCohortMemberSchema = z.object({
  memberId: z.string().min(1),
  role: z.enum(['PARTICIPANT', 'ASSISTANT', 'MENTOR']).default('PARTICIPANT'),
  metaJson: z.string().optional(),
});

export const createMilestoneSchema = z.object({
  title: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  targetDate: z.string().datetime().optional(),
  tagsJson: z.string().optional(),
  orderIndex: z.number().int().min(0),
});

export const updateMilestoneSchema = z.object({
  title: z.string().min(1).optional(),
  descriptionMarkdown: z.string().optional(),
  targetDate: z.string().datetime().optional().nullable(),
  tagsJson: z.string().optional(),
  orderIndex: z.number().int().min(0).optional(),
});

export const createEventAnnotationSchema = z.object({
  milestoneId: z.string().optional(),
  eventType: z.enum(['SESSION', 'RITUAL', 'CONFLICT', 'CELEBRATION', 'OTHER']),
  summaryMarkdown: z.string().min(1),
  impactScore: z.number().int().min(-5).max(5).default(0),
  metaJson: z.string().optional(),
  ts: z.string().datetime().optional(),
});

export const createCohortTemplateSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  category: z.string().optional(),
  durationDays: z.number().int().positive().optional(),
  isPublic: z.boolean().default(true),
  tagsJson: z.string().optional(),
  settingsJson: z.string().optional(),
});

export const createTemplateMilestoneSchema = z.object({
  title: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  suggestedDayOffset: z.number().int().min(0).optional(),
  tagsJson: z.string().optional(),
  orderIndex: z.number().int().min(0),
});

export const createMemberJourneyEntrySchema = z.object({
  entryType: z.enum(['REFLECTION', 'GOAL', 'LEARNING', 'CHALLENGE', 'CELEBRATION', 'NOTE']),
  title: z.string().optional(),
  contentMarkdown: z.string().min(1),
  sentiment: z.number().min(-1).max(1).optional(),
  isPrivate: z.boolean().default(false),
});

export const createEventResponseSchema = z.object({
  responseType: z.enum(['ATTENDED', 'FEEDBACK', 'IMPACT_REPORT', 'SKIP_REASON']),
  rating: z.number().int().min(1).max(5).optional(),
  contentMarkdown: z.string().optional(),
  sentiment: z.number().min(-1).max(1).optional(),
  metaJson: z.string().optional(),
});
