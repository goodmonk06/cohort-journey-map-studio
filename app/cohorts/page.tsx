import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import Header from '@/components/Header';

type CohortWithCounts = {
  id: string;
  name: string;
  key: string;
  descriptionMarkdown: string | null;
  startDate: string;
  endDate: string | null;
  _count: {
    members: number;
    milestones: number;
    eventAnnotations: number;
  };
};

async function getCohorts(): Promise<CohortWithCounts[]> {
  const apiUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${apiUrl}/api/cohorts`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch cohorts');
      return [];
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching cohorts:', error);
    return [];
  }
}

export default async function CohortsPage() {
  const cohorts = await getCohorts();

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Cohorts</h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage all cohort journeys
            </p>
          </div>
        </div>

        {cohorts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h2 className="text-2xl font-semibold mb-2">No cohorts yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Get started by running the seed script to create sample data
            </p>
            <code className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              npm run db:seed
            </code>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cohorts.map((cohort) => (
              <Link
                key={cohort.id}
                href={`/cohorts/${cohort.id}`}
                className="block p-6 border border-gray-200 dark:border-gray-800 rounded-lg hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <h2 className="text-xl font-bold">{cohort.name}</h2>
                  <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                    {cohort.key}
                  </span>
                </div>

                {cohort.descriptionMarkdown && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {cohort.descriptionMarkdown}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Start Date:</span>
                    <span className="font-medium">
                      {formatDate(cohort.startDate)}
                    </span>
                  </div>
                  {cohort.endDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">End Date:</span>
                      <span className="font-medium">
                        {formatDate(cohort.endDate)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div>
                      <div className="font-bold text-lg">
                        {cohort._count.members}
                      </div>
                      <div className="text-gray-500">Members</div>
                    </div>
                    <div>
                      <div className="font-bold text-lg">
                        {cohort._count.milestones}
                      </div>
                      <div className="text-gray-500">Milestones</div>
                    </div>
                    <div>
                      <div className="font-bold text-lg">
                        {cohort._count.eventAnnotations}
                      </div>
                      <div className="text-gray-500">Events</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
