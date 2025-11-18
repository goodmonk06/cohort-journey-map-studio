import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl text-center">
        <h1 className="text-5xl font-bold mb-6">Cohort Journey Map Studio</h1>
        <p className="text-xl mb-8 text-gray-600 dark:text-gray-400">
          Visualize and annotate cohort journeys through time. Map milestones, events, and emotional beats for your cohorts.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/cohorts"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Cohorts
          </Link>
          <a
            href="https://github.com/goodmonk06/cohort-journey-map-studio"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
          >
            Documentation
          </a>
        </div>
      </div>
    </div>
  );
}
