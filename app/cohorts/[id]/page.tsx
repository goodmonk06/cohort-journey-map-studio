import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import Header from '@/components/Header';
import Timeline from '@/components/Timeline';
import ImpactChart from '@/components/ImpactChart';

type CohortDetail = {
  id: string;
  name: string;
  key: string;
  descriptionMarkdown: string | null;
  startDate: string;
  endDate: string | null;
  communityId: string;
  members: Array<{
    id: string;
    memberId: string;
    role: string;
    joinedAt: string;
    leftAt: string | null;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    descriptionMarkdown: string | null;
    targetDate: string | null;
    orderIndex: number;
    eventAnnotations: Array<{
      id: string;
      ts: string;
      eventType: string;
      summaryMarkdown: string;
      impactScore: number;
    }>;
  }>;
  eventAnnotations: Array<{
    id: string;
    ts: string;
    eventType: string;
    summaryMarkdown: string;
    impactScore: number;
    milestoneId: string | null;
  }>;
};

async function getCohort(id: string): Promise<CohortDetail | null> {
  const apiUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${apiUrl}/api/cohorts/${id}`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching cohort:', error);
    return null;
  }
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CohortDetailPage({ params }: PageProps) {
  const { id } = await params;
  const cohort = await getCohort(id);

  if (!cohort) {
    notFound();
  }

  // Calculate impact statistics
  const totalImpact = cohort.eventAnnotations.reduce(
    (sum, event) => sum + event.impactScore,
    0
  );
  const avgImpact =
    cohort.eventAnnotations.length > 0
      ? (totalImpact / cohort.eventAnnotations.length).toFixed(1)
      : '0';
  const positiveEvents = cohort.eventAnnotations.filter(
    (e) => e.impactScore > 0
  ).length;
  const negativeEvents = cohort.eventAnnotations.filter(
    (e) => e.impactScore < 0
  ).length;

  // Get unassigned events
  const unassignedEvents = cohort.eventAnnotations.filter(
    (event) => !event.milestoneId
  );

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
            <Link href="/cohorts" className="hover:underline">
              Cohorts
            </Link>
            <span>/</span>
            <span>{cohort.name}</span>
          </div>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">{cohort.name}</h1>
                <span className="text-sm px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                  {cohort.key}
                </span>
              </div>
              {cohort.descriptionMarkdown && (
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  {cohort.descriptionMarkdown}
                </p>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Duration</div>
              <div className="text-xl font-bold">
                {formatDate(cohort.startDate)} -{' '}
                {cohort.endDate ? formatDate(cohort.endDate) : 'Ongoing'}
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Members</div>
              <div className="text-3xl font-bold">{cohort.members.length}</div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Milestones</div>
              <div className="text-3xl font-bold">{cohort.milestones.length}</div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Total Events</div>
              <div className="text-3xl font-bold">
                {cohort.eventAnnotations.length}
              </div>
            </div>
          </div>
        </div>

        {/* Impact Overview */}
        <div className="mb-8 p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Impact Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div>
              <div className="text-sm text-gray-500 mb-1">Total Impact</div>
              <div className="text-3xl font-bold">{totalImpact > 0 ? '+' : ''}{totalImpact}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Average Impact</div>
              <div className="text-3xl font-bold">{avgImpact > '0' ? '+' : ''}{avgImpact}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Positive Events</div>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {positiveEvents}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Negative Events</div>
              <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                {negativeEvents}
              </div>
            </div>
          </div>
          <ImpactChart events={cohort.eventAnnotations} />
        </div>

        {/* Timeline */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Journey Timeline</h2>
          {cohort.milestones.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">No milestones yet</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Create milestones to track the cohort journey
              </p>
            </div>
          ) : (
            <Timeline
              milestones={cohort.milestones}
              unassignedEvents={unassignedEvents}
            />
          )}
        </div>
      </main>
    </>
  );
}
