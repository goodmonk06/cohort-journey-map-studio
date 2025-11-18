import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clean up existing data
  await prisma.journeyEventAnnotation.deleteMany();
  await prisma.journeyMilestone.deleteMany();
  await prisma.cohortMember.deleteMany();
  await prisma.cohort.deleteMany();

  // Create sample cohort
  const cohort = await prisma.cohort.create({
    data: {
      communityId: 'community-001',
      key: 'cohort-2024-winter',
      name: 'Winter 2024 Leadership Program',
      descriptionMarkdown:
        'A 6-month intensive leadership development program focusing on community building, conflict resolution, and transformative practices.',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-07-15'),
    },
  });

  console.log('✅ Created cohort:', cohort.name);

  // Create members
  const members = await Promise.all([
    prisma.cohortMember.create({
      data: {
        cohortId: cohort.id,
        memberId: 'user-001',
        role: 'MENTOR',
        metaJson: JSON.stringify({ name: 'Sarah Chen', expertise: 'Leadership' }),
      },
    }),
    prisma.cohortMember.create({
      data: {
        cohortId: cohort.id,
        memberId: 'user-002',
        role: 'ASSISTANT',
        metaJson: JSON.stringify({ name: 'Marcus Johnson', expertise: 'Facilitation' }),
      },
    }),
    ...Array.from({ length: 12 }, (_, i) =>
      prisma.cohortMember.create({
        data: {
          cohortId: cohort.id,
          memberId: `user-${String(i + 3).padStart(3, '0')}`,
          role: 'PARTICIPANT',
          metaJson: JSON.stringify({ name: `Participant ${i + 1}` }),
        },
      })
    ),
  ]);

  console.log('✅ Created members:', members.length);

  // Create milestones
  const milestones = await Promise.all([
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 0,
        title: 'Orientation & Community Formation',
        descriptionMarkdown:
          'Initial gathering to set intentions, establish community agreements, and build trust among participants.',
        targetDate: new Date('2024-01-20'),
        tagsJson: JSON.stringify(['onboarding', 'community']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 1,
        title: 'Self-Awareness Deep Dive',
        descriptionMarkdown:
          'Intensive work on personal leadership styles, strengths, blind spots, and growth areas.',
        targetDate: new Date('2024-02-15'),
        tagsJson: JSON.stringify(['personal-growth', 'reflection']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 2,
        title: 'Mid-Program Retreat',
        descriptionMarkdown:
          'Three-day immersive retreat focusing on conflict transformation and authentic communication.',
        targetDate: new Date('2024-03-25'),
        tagsJson: JSON.stringify(['retreat', 'intensive', 'conflict-resolution']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 3,
        title: 'Community Project Launch',
        descriptionMarkdown:
          'Participants design and begin implementing real-world leadership projects in their communities.',
        targetDate: new Date('2024-04-30'),
        tagsJson: JSON.stringify(['action', 'project', 'impact']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 4,
        title: 'Integration & Practice',
        descriptionMarkdown:
          'Ongoing support and peer coaching as projects unfold and challenges arise.',
        targetDate: new Date('2024-06-01'),
        tagsJson: JSON.stringify(['practice', 'support', 'peer-coaching']),
      },
    }),
    prisma.journeyMilestone.create({
      data: {
        cohortId: cohort.id,
        orderIndex: 5,
        title: 'Completion Ceremony & Transition',
        descriptionMarkdown:
          'Celebrating accomplishments, honoring the journey, and preparing for life beyond the cohort.',
        targetDate: new Date('2024-07-10'),
        tagsJson: JSON.stringify(['completion', 'celebration', 'transition']),
      },
    }),
  ]);

  console.log('✅ Created milestones:', milestones.length);

  // Create event annotations with varied impact scores
  const events = await Promise.all([
    // Orientation milestone events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[0].id,
        ts: new Date('2024-01-20T10:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'Opening circle: Participants shared hopes and fears. Strong sense of vulnerability and connection established.',
        impactScore: 4,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[0].id,
        ts: new Date('2024-01-21T14:00:00Z'),
        eventType: 'RITUAL',
        summaryMarkdown: 'Community agreements ceremony. Everyone contributed to creating shared norms and practices.',
        impactScore: 3,
      },
    }),
    // Self-awareness milestone events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[1].id,
        ts: new Date('2024-02-10T09:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'Leadership styles assessment and debrief. Participants gained insights into their patterns.',
        impactScore: 3,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[1].id,
        ts: new Date('2024-02-18T16:00:00Z'),
        eventType: 'CONFLICT',
        summaryMarkdown: 'Tension emerged between two participants about communication styles. Difficult but important moment.',
        impactScore: -2,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[1].id,
        ts: new Date('2024-02-22T13:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'Breakthrough: The two participants in conflict had a restorative conversation facilitated by a peer.',
        impactScore: 5,
      },
    }),
    // Retreat milestone events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-25T08:00:00Z'),
        eventType: 'RITUAL',
        summaryMarkdown: 'Retreat opening: Threshold crossing ceremony marked transition into intensive work.',
        impactScore: 4,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-26T10:00:00Z'),
        eventType: 'CONFLICT',
        summaryMarkdown: 'Major group conflict surfaced around power dynamics and inclusivity. Painful but necessary.',
        impactScore: -4,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-26T19:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'Deep facilitated session to process the conflict. Tears, truth-telling, and repair work.',
        impactScore: 4,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[2].id,
        ts: new Date('2024-03-27T20:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'Closing ceremony: Group emerged with deeper trust and commitment after working through conflict.',
        impactScore: 5,
      },
    }),
    // Project launch events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[3].id,
        ts: new Date('2024-04-28T14:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'Project presentations: Each participant shared their community leadership project vision.',
        impactScore: 3,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[3].id,
        ts: new Date('2024-05-05T10:00:00Z'),
        eventType: 'OTHER',
        summaryMarkdown: 'One participant struggling with project implementation. Feeling overwhelmed and discouraged.',
        impactScore: -3,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[3].id,
        ts: new Date('2024-05-10T15:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'First project milestone achieved! Participant who was struggling got support and made progress.',
        impactScore: 4,
      },
    }),
    // Integration events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[4].id,
        ts: new Date('2024-06-03T09:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'Peer coaching circles: Participants supporting each other through project challenges.',
        impactScore: 3,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[4].id,
        ts: new Date('2024-06-20T11:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'Multiple participants reporting significant impact from their projects in their communities.',
        impactScore: 5,
      },
    }),
    // Completion events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: milestones[5].id,
        ts: new Date('2024-07-10T16:00:00Z'),
        eventType: 'RITUAL',
        summaryMarkdown: 'Completion ceremony: Stories shared, tears shed, commitments made for ongoing connection.',
        impactScore: 5,
      },
    }),
    // Unassigned events
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: null,
        ts: new Date('2024-03-15T12:00:00Z'),
        eventType: 'OTHER',
        summaryMarkdown: 'Informal gathering: Spontaneous lunch meetup organized by participants outside formal sessions.',
        impactScore: 2,
      },
    }),
    prisma.journeyEventAnnotation.create({
      data: {
        cohortId: cohort.id,
        milestoneId: null,
        ts: new Date('2024-05-22T18:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'Surprise birthday celebration for one of the participants. Community care in action.',
        impactScore: 2,
      },
    }),
  ]);

  console.log('✅ Created events:', events.length);

  // Create a second cohort for variety
  const cohort2 = await prisma.cohort.create({
    data: {
      communityId: 'community-001',
      key: 'cohort-2024-spring',
      name: 'Spring 2024 Innovation Lab',
      descriptionMarkdown:
        'A collaborative space for experimenting with new community practices and rituals.',
      startDate: new Date('2024-03-01'),
      endDate: null, // Still ongoing
    },
  });

  await prisma.cohortMember.createMany({
    data: Array.from({ length: 8 }, (_, i) => ({
      cohortId: cohort2.id,
      memberId: `user-${String(i + 20).padStart(3, '0')}`,
      role: 'PARTICIPANT',
      metaJson: JSON.stringify({ name: `Innovator ${i + 1}` }),
    })),
  });

  const milestone2 = await prisma.journeyMilestone.create({
    data: {
      cohortId: cohort2.id,
      orderIndex: 0,
      title: 'Experimentation Phase',
      descriptionMarkdown: 'Testing new formats and practices for community engagement.',
      targetDate: new Date('2024-04-01'),
      tagsJson: JSON.stringify(['innovation', 'experimentation']),
    },
  });

  await prisma.journeyEventAnnotation.createMany({
    data: [
      {
        cohortId: cohort2.id,
        milestoneId: milestone2.id,
        ts: new Date('2024-03-15T14:00:00Z'),
        eventType: 'SESSION',
        summaryMarkdown: 'First innovation workshop: Brainstorming new ritual formats.',
        impactScore: 3,
      },
      {
        cohortId: cohort2.id,
        milestoneId: milestone2.id,
        ts: new Date('2024-04-01T10:00:00Z'),
        eventType: 'CELEBRATION',
        summaryMarkdown: 'Successfully piloted a new "story circle" format with great feedback.',
        impactScore: 4,
      },
    ],
  });

  console.log('✅ Created second cohort:', cohort2.name);

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
