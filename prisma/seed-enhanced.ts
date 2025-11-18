import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting enhanced seed...');

  // Clean up existing data
  console.log('Cleaning up existing data...');
  await prisma.eventResponse.deleteMany();
  await prisma.memberJourneyEntry.deleteMany();
  await prisma.journeyEventAnnotation.deleteMany();
  await prisma.journeyMilestone.deleteMany();
  await prisma.cohortPhase.deleteMany();
  await prisma.journeyInsight.deleteMany();
  await prisma.cohortTag.deleteMany();
  await prisma.cohortMember.deleteMany();
  await prisma.cohort.deleteMany();
  await prisma.templateTag.deleteMany();
  await prisma.templateMilestone.deleteMany();
  await prisma.cohortTemplate.deleteMany();

  // ========================================
  // CREATE COHORT TEMPLATES
  // ========================================
  console.log('Creating cohort templates...');

  const leadershipTemplate = await prisma.cohortTemplate.create({
    data: {
      key: 'leadership-intensive-6mo',
      name: 'Leadership Intensive (6 months)',
      descriptionMarkdown:
        'A comprehensive 6-month leadership development program focusing on self-awareness, community building, and transformative practices.',
      category: 'leadership',
      durationDays: 180,
      isPublic: true,
      tagsJson: JSON.stringify(['leadership', 'transformation', 'intensive']),
    },
  });

  await prisma.templateMilestone.createMany({
    data: [
      {
        templateId: leadershipTemplate.id,
        orderIndex: 0,
        title: 'Orientation & Community Formation',
        descriptionMarkdown: 'Building trust and establishing community agreements',
        suggestedDayOffset: 5,
      },
      {
        templateId: leadershipTemplate.id,
        orderIndex: 1,
        title: 'Self-Awareness Deep Dive',
        descriptionMarkdown: 'Personal leadership styles and growth areas',
        suggestedDayOffset: 35,
      },
      {
        templateId: leadershipTemplate.id,
        orderIndex: 2,
        title: 'Mid-Program Retreat',
        descriptionMarkdown: 'Conflict transformation and authentic communication',
        suggestedDayOffset: 90,
      },
      {
        templateId: leadershipTemplate.id,
        orderIndex: 3,
        title: 'Community Project Launch',
        descriptionMarkdown: 'Designing real-world leadership projects',
        suggestedDayOffset: 120,
      },
      {
        templateId: leadershipTemplate.id,
        orderIndex: 4,
        title: 'Integration & Practice',
        descriptionMarkdown: 'Peer coaching and project support',
        suggestedDayOffset: 150,
      },
      {
        templateId: leadershipTemplate.id,
        orderIndex: 5,
        title: 'Completion Ceremony',
        descriptionMarkdown: 'Celebrating accomplishments and transitions',
        suggestedDayOffset: 175,
      },
    ],
  });

  const innovationTemplate = await prisma.cohortTemplate.create({
    data: {
      key: 'innovation-lab-3mo',
      name: 'Innovation Lab (3 months)',
      descriptionMarkdown:
        'A fast-paced experimental space for testing new community practices and rituals.',
      category: 'innovation',
      durationDays: 90,
      isPublic: true,
      tagsJson: JSON.stringify(['innovation', 'experimental', 'short-term']),
    },
  });

  await prisma.templateMilestone.createMany({
    data: [
      {
        templateId: innovationTemplate.id,
        orderIndex: 0,
        title: 'Kickoff & Ideation',
        suggestedDayOffset: 3,
      },
      {
        templateId: innovationTemplate.id,
        orderIndex: 1,
        title: 'Prototype Phase',
        suggestedDayOffset: 20,
      },
      {
        templateId: innovationTemplate.id,
        orderIndex: 2,
        title: 'Testing & Iteration',
        suggestedDayOffset: 45,
      },
      {
        templateId: innovationTemplate.id,
        orderIndex: 3,
        title: 'Showcase & Reflection',
        suggestedDayOffset: 85,
      },
    ],
  });

  console.log(`✅ Created ${2} templates`);

  // ========================================
  // CREATE COHORTS FROM TEMPLATES
  // ========================================
  console.log('Creating cohorts...');

  const cohort1 = await prisma.cohort.create({
    data: {
      communityId: 'community-001',
      key: 'cohort-2024-winter',
      name: 'Winter 2024 Leadership Program',
      descriptionMarkdown:
        'A 6-month intensive leadership development program focusing on community building, conflict resolution, and transformative practices.',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-07-15'),
      status: 'COMPLETED',
      templateId: leadershipTemplate.id,
      maxCapacity: 15,
    },
  });

  // Create phases for cohort1
  await prisma.cohortPhase.createMany({
    data: [
      {
        cohortId: cohort1.id,
        name: 'Foundation',
        descriptionMarkdown: 'Building community and self-awareness',
        orderIndex: 0,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-03-15'),
        status: 'COMPLETED',
      },
      {
        cohortId: cohort1.id,
        name: 'Transformation',
        descriptionMarkdown: 'Deep work and conflict resolution',
        orderIndex: 1,
        startDate: new Date('2024-03-16'),
        endDate: new Date('2024-05-15'),
        status: 'COMPLETED',
      },
      {
        cohortId: cohort1.id,
        name: 'Integration',
        descriptionMarkdown: 'Practice and completion',
        orderIndex: 2,
        startDate: new Date('2024-05-16'),
        endDate: new Date('2024-07-15'),
        status: 'COMPLETED',
      },
    ],
  });

  const cohort2 = await prisma.cohort.create({
    data: {
      communityId: 'community-001',
      key: 'cohort-2024-spring',
      name: 'Spring 2024 Innovation Lab',
      descriptionMarkdown:
        'A collaborative space for experimenting with new community practices and rituals.',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2024-05-31'),
      status: 'ACTIVE',
      templateId: innovationTemplate.id,
      maxCapacity: 10,
    },
  });

  const cohort3 = await prisma.cohort.create({
    data: {
      communityId: 'community-002',
      key: 'cohort-2024-summer',
      name: 'Summer 2024 Leadership Intensive',
      descriptionMarkdown: 'Second cohort of the leadership program with refined curriculum.',
      startDate: new Date('2024-06-01'),
      status: 'ACTIVE',
      templateId: leadershipTemplate.id,
    },
  });

  console.log(`✅ Created ${3} cohorts`);

  // ========================================
  // CREATE MEMBERS
  // ========================================
  console.log('Creating cohort members...');

  const cohort1Members = await Promise.all([
    prisma.cohortMember.create({
      data: {
        cohortId: cohort1.id,
        memberId: 'user-001',
        role: 'MENTOR',
        status: 'COMPLETED',
        participationScore: 0.95,
        impactScore: 4.5,
        metaJson: JSON.stringify({ name: 'Sarah Chen', expertise: 'Leadership', email: 'sarah@example.com' }),
      },
    }),
    prisma.cohortMember.create({
      data: {
        cohortId: cohort1.id,
        memberId: 'user-002',
        role: 'ASSISTANT',
        status: 'COMPLETED',
        participationScore: 0.92,
        impactScore: 4.2,
        metaJson: JSON.stringify({ name: 'Marcus Johnson', expertise: 'Facilitation' }),
      },
    }),
    ...Array.from({ length: 12 }, (_, i) =>
      prisma.cohortMember.create({
        data: {
          cohortId: cohort1.id,
          memberId: `user-${String(i + 3).padStart(3, '0')}`,
          role: 'PARTICIPANT',
          status: i < 10 ? 'COMPLETED' : 'WITHDRAWN',
          participationScore: 0.7 + Math.random() * 0.3,
          impactScore: 2 + Math.random() * 3,
          leftAt: i >= 10 ? new Date('2024-04-15') : undefined,
          metaJson: JSON.stringify({
            name: `Participant ${i + 1}`,
            email: `participant${i + 1}@example.com`,
          }),
        },
      })
    ),
  ]);

  const cohort2Members = await prisma.cohortMember.createMany({
    data: Array.from({ length: 8 }, (_, i) => ({
      cohortId: cohort2.id,
      memberId: `user-${String(i + 20).padStart(3, '0')}`,
      role: 'PARTICIPANT' as const,
      status: 'ACTIVE' as const,
      participationScore: 0.6 + Math.random() * 0.4,
      impactScore: 1 + Math.random() * 4,
      metaJson: JSON.stringify({ name: `Innovator ${i + 1}` }),
    })),
  });

  console.log(`✅ Created ${cohort1Members.length + 8} members`);

  // ========================================
  // CREATE MILESTONES (from seed.ts)
  // ========================================
  console.log('Creating journey milestones...');

  const phases = await prisma.cohortPhase.findMany({ where: { cohortId: cohort1.id } });

  const milestones = await Promise.all([
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[0].id,
        orderIndex: 0,
        title: 'Orientation & Community Formation',
        descriptionMarkdown:
          'Initial gathering to set intentions, establish community agreements, and build trust among participants.',
        targetDate: new Date('2024-01-20'),
        completedDate: new Date('2024-01-21'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['onboarding', 'community']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[0].id,
        orderIndex: 1,
        title: 'Self-Awareness Deep Dive',
        descriptionMarkdown:
          'Intensive work on personal leadership styles, strengths, blind spots, and growth areas.',
        targetDate: new Date('2024-02-15'),
        completedDate: new Date('2024-02-22'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['personal-growth', 'reflection']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[1].id,
        orderIndex: 2,
        title: 'Mid-Program Retreat',
        descriptionMarkdown:
          'Three-day immersive retreat focusing on conflict transformation and authentic communication.',
        targetDate: new Date('2024-03-25'),
        completedDate: new Date('2024-03-27'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['retreat', 'intensive', 'conflict-resolution']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[1].id,
        orderIndex: 3,
        title: 'Community Project Launch',
        descriptionMarkdown:
          'Participants design and begin implementing real-world leadership projects in their communities.',
        targetDate: new Date('2024-04-30'),
        completedDate: new Date('2024-05-05'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['action', 'project', 'impact']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[2].id,
        orderIndex: 4,
        title: 'Integration & Practice',
        descriptionMarkdown:
          'Ongoing support and peer coaching as projects unfold and challenges arise.',
        targetDate: new Date('2024-06-01'),
        completedDate: new Date('2024-06-20'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['practice', 'support', 'peer-coaching']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort1.id,
        phaseId: phases[2].id,
        orderIndex: 5,
        title: 'Completion Ceremony & Transition',
        descriptionMarkdown:
          'Celebrating accomplishments, honoring the journey, and preparing for life beyond the cohort.',
        targetDate: new Date('2024-07-10'),
        completedDate: new Date('2024-07-10'),
        status: 'COMPLETED',
        tagsJson: JSON.stringify(['completion', 'celebration', 'transition']),
      },
    }),
  ]);

  console.log(`✅ Created ${milestones.length} milestones`);

  // Continue in next part due to length...
  console.log('Creating event annotations...');

  // Events from original seed (abbreviated for space)
  const events = await Promise.all([
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort1.id,
        milestoneId: milestones[0].id,
        ts: new Date('2024-01-20T10:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown:
          'Opening circle: Participants shared hopes and fears. Strong sense of vulnerability and connection established.',
        impactScore: 4,
        visibility: 'PUBLIC',
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort1.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-26T10:00:00Z'),
        eventType: 'CONFLICT',
        summaryMarkdown:
          'Major group conflict surfaced around power dynamics and inclusivity. Painful but necessary.',
        impactScore: -4,
        visibility: 'MEMBERS_ONLY',
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort1.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-27T20:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown:
          'Closing ceremony: Group emerged with deeper trust and commitment after working through conflict.',
        impactScore: 5,
        visibility: 'PUBLIC',
      },
    }),
  ]);

  console.log(`✅ Created ${events.length} events (abbreviated for space)`);

  // Member Journey Entries
  console.log('Creating member journey entries...');

  const journeyEntries = await Promise.all([
    prisma.memberJourneyEntry.create({
      data: {
        cohortMemberId: cohort1Members[2].id,
        memberId: cohort1Members[2].memberId,
        entryType: 'REFLECTION',
        title: 'Week 1 Reflections',
        contentMarkdown:
          'This first week has been overwhelming in the best way. The vulnerability in the opening circle touched me deeply.',
        sentiment: 0.8,
      },
    }),
    prisma.memberJourneyEntry.create({
      data: {
        cohortMemberId: cohort1Members[2].id,
        memberId: cohort1Members[2].memberId,
        entryType: 'CHALLENGE',
        title: 'Struggling with conflict',
        contentMarkdown:
          'The retreat brought up a lot of difficult emotions. Finding it hard to stay present.',
        sentiment: -0.3,
      },
    }),
    prisma.memberJourneyEntry.create({
      data: {
        cohortMemberId: cohort1Members[2].id,
        memberId: cohort1Members[2].memberId,
        entryType: 'CELEBRATION',
        title: 'Breakthrough!',
        contentMarkdown:
          'Had a restorative conversation with the person I was in conflict with. Feeling so much lighter.',
        sentiment: 0.9,
      },
    }),
  ]);

  console.log(`✅ Created ${journeyEntries.length} journey entries`);

  // Journey Insights
  console.log('Creating journey insights...');

  const insights = await Promise.all([
    prisma.journeyInsight.create({
      data: {
        cohortId: cohort1.id,
        insightType: 'PATTERN_DETECTED',
        title: 'Conflict-to-Celebration Pattern',
        descriptionMarkdown:
          'Analysis shows a strong pattern of conflict events being followed by celebration events with high impact scores. This suggests effective conflict transformation practices.',
        confidence: 0.85,
        priority: 'MEDIUM',
        status: 'NEW',
        dataJson: JSON.stringify({ conflictToCelebrationCount: 2 }),
      },
    }),
    prisma.journeyInsight.create({
      data: {
        cohortId: cohort1.id,
        insightType: 'RECOMMENDATION',
        title: 'Maintain Peer Coaching Intensity',
        descriptionMarkdown:
          'The Integration phase showed high engagement and impact. Consider extending peer coaching sessions in future cohorts.',
        confidence: 0.75,
        priority: 'HIGH',
        status: 'ACKNOWLEDGED',
      },
    }),
  ]);

  console.log(`✅ Created ${insights.length} journey insights`);

  // Tags
  await prisma.cohortTag.createMany({
    data: [
      { cohortId: cohort1.id, name: 'leadership', color: '#3b82f6' },
      { cohortId: cohort1.id, name: 'completed', color: '#10b981' },
      { cohortId: cohort2.id, name: 'innovation', color: '#8b5cf6' },
    ],
  });

  console.log('✅ Created cohort tags');

  // Update template usage counts
  await prisma.cohortTemplate.update({
    where: { id: leadershipTemplate.id },
    data: { usageCount: 2 },
  });

  await prisma.cohortTemplate.update({
    where: { id: innovationTemplate.id },
    data: { usageCount: 1 },
  });

  console.log('🎉 Enhanced seed completed successfully!');
  console.log(`
Summary:
  - 2 cohort templates
  - 3 cohorts
  - ${cohort1Members.length + 8} members
  - ${milestones.length} milestones
  - ${events.length} events
  - ${journeyEntries.length} journey entries
  - ${insights.length} insights
  `);
}

main()
  .catch(e => {
    console.error('❌ Enhanced seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
