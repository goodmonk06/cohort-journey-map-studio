#!/usr/bin/env tsx
/**
 * Cohort Journey Map Studio CLI
 * Usage: npm run cli -- <command> [options]
 */

import { PrismaClient } from '@prisma/client';
import { Command } from 'commander';

const prisma = new PrismaClient();
const program = new Command();

program
  .name('cohort-cli')
  .description('CLI for managing cohort journeys')
  .version('1.0.0');

// List cohorts
program
  .command('list')
  .description('List all cohorts')
  .option('-s, --status <status>', 'Filter by status')
  .action(async (options) => {
    const cohorts = await prisma.cohort.findMany({
      where: options.status ? { status: options.status } : undefined,
      include: {
        _count: {
          select: {
            members: true,
            milestones: true,
            eventAnnotations: true,
          },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    console.log(`\nFound ${cohorts.length} cohort(s):\n`);

    cohorts.forEach(cohort => {
      console.log(`📊 ${cohort.name} (${cohort.key})`);
      console.log(`   Status: ${cohort.status}`);
      console.log(`   Started: ${cohort.startDate.toLocaleDateString()}`);
      console.log(`   Members: ${cohort._count.members}`);
      console.log(`   Milestones: ${cohort._count.milestones}`);
      console.log(`   Events: ${cohort._count.eventAnnotations}`);
      console.log('');
    });
  });

// Get cohort details
program
  .command('show <cohortId>')
  .description('Show detailed information about a cohort')
  .action(async (cohortId) => {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        members: true,
        milestones: { orderBy: { orderIndex: 'asc' } },
        eventAnnotations: { orderBy: { ts: 'desc' }, take: 5 },
      },
    });

    if (!cohort) {
      console.error(`❌ Cohort not found: ${cohortId}`);
      process.exit(1);
    }

    console.log(`\n📊 ${cohort.name}`);
    console.log(`Key: ${cohort.key}`);
    console.log(`Status: ${cohort.status}`);
    console.log(`Community: ${cohort.communityId}`);
    console.log(`\nDuration: ${cohort.startDate.toLocaleDateString()} → ${cohort.endDate?.toLocaleDateString() || 'ongoing'}`);

    console.log(`\n👥 Members: ${cohort.members.length}`);
    cohort.members.slice(0, 5).forEach(m => {
      const meta = m.metaJson ? JSON.parse(m.metaJson) : {};
      console.log(`   - ${meta.name || m.memberId} (${m.role})`);
    });

    console.log(`\n🎯 Milestones: ${cohort.milestones.length}`);
    cohort.milestones.forEach(m => {
      console.log(`   ${m.orderIndex + 1}. ${m.title} [${m.status}]`);
    });

    console.log(`\n📅 Recent Events: ${cohort.eventAnnotations.length}`);
    cohort.eventAnnotations.slice(0, 3).forEach(e => {
      console.log(`   - ${e.eventType} (impact: ${e.impactScore > 0 ? '+' : ''}${e.impactScore})`);
    });

    console.log('');
  });

// Export cohort data
program
  .command('export <cohortId>')
  .description('Export cohort data as JSON')
  .option('-o, --output <file>', 'Output file path')
  .action(async (cohortId, options) => {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        members: true,
        milestones: {
          orderBy: { orderIndex: 'asc' },
          include: {
            eventAnnotations: true,
          },
        },
        eventAnnotations: { orderBy: { ts: 'asc' } },
        phases: true,
        insights: true,
      },
    });

    if (!cohort) {
      console.error(`❌ Cohort not found: ${cohortId}`);
      process.exit(1);
    }

    const json = JSON.stringify(cohort, null, 2);

    if (options.output) {
      const fs = await import('fs/promises');
      await fs.writeFile(options.output, json);
      console.log(`✅ Exported to ${options.output}`);
    } else {
      console.log(json);
    }
  });

// Analyze cohort
program
  .command('analyze <cohortId>')
  .description('Run analytics on a cohort')
  .action(async (cohortId) => {
    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        members: true,
        milestones: true,
        eventAnnotations: { orderBy: { ts: 'asc' } },
      },
    });

    if (!cohort) {
      console.error(`❌ Cohort not found: ${cohortId}`);
      process.exit(1);
    }

    console.log(`\n📊 Analysis for: ${cohort.name}\n`);

    // Member stats
    const activeMembers = cohort.members.filter(m => m.status === 'ACTIVE' || m.status === 'COMPLETED');
    const withdrawnMembers = cohort.members.filter(m => m.status === 'WITHDRAWN');
    const retentionRate = (activeMembers.length / cohort.members.length) * 100;

    console.log(`👥 Member Statistics:`);
    console.log(`   Total Members: ${cohort.members.length}`);
    console.log(`   Active/Completed: ${activeMembers.length}`);
    console.log(`   Withdrawn: ${withdrawnMembers.length}`);
    console.log(`   Retention Rate: ${retentionRate.toFixed(1)}%`);

    // Milestone stats
    const completedMilestones = cohort.milestones.filter(m => m.status === 'COMPLETED');
    const milestoneCompletion = (completedMilestones.length / cohort.milestones.length) * 100;

    console.log(`\n🎯 Milestone Progress:`);
    console.log(`   Total Milestones: ${cohort.milestones.length}`);
    console.log(`   Completed: ${completedMilestones.length}`);
    console.log(`   Completion Rate: ${milestoneCompletion.toFixed(1)}%`);

    // Impact stats
    const totalImpact = cohort.eventAnnotations.reduce((sum, e) => sum + e.impactScore, 0);
    const avgImpact = totalImpact / Math.max(cohort.eventAnnotations.length, 1);
    const positiveEvents = cohort.eventAnnotations.filter(e => e.impactScore > 0).length;
    const negativeEvents = cohort.eventAnnotations.filter(e => e.impactScore < 0).length;

    console.log(`\n📈 Impact Analysis:`);
    console.log(`   Total Events: ${cohort.eventAnnotations.length}`);
    console.log(`   Total Impact: ${totalImpact > 0 ? '+' : ''}${totalImpact}`);
    console.log(`   Average Impact: ${avgImpact.toFixed(2)}`);
    console.log(`   Positive Events: ${positiveEvents}`);
    console.log(`   Negative Events: ${negativeEvents}`);

    // Event type distribution
    const eventTypes = cohort.eventAnnotations.reduce((acc, e) => {
      acc[e.eventType] = (acc[e.eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log(`\n📅 Event Distribution:`);
    Object.entries(eventTypes).forEach(([type, count]) => {
      console.log(`   ${type}: ${count}`);
    });

    console.log('');
  });

// List templates
program
  .command('templates')
  .description('List all cohort templates')
  .action(async () => {
    const templates = await prisma.cohortTemplate.findMany({
      include: {
        _count: {
          select: {
            cohorts: true,
            milestones: true,
          },
        },
      },
      orderBy: { usageCount: 'desc' },
    });

    console.log(`\nFound ${templates.length} template(s):\n`);

    templates.forEach(t => {
      console.log(`📋 ${t.name} (${t.key})`);
      console.log(`   Category: ${t.category || 'uncategorized'}`);
      console.log(`   Duration: ${t.durationDays || 'flexible'} days`);
      console.log(`   Used by: ${t._count.cohorts} cohort(s)`);
      console.log(`   Milestones: ${t._count.milestones}`);
      console.log('');
    });
  });

program.parse();
