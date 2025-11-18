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
