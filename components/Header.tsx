import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl">🗺️</div>
            <span className="text-xl font-bold">Cohort Journey Map Studio</span>
          </Link>
          <nav className="flex space-x-4">
            <Link
              href="/cohorts"
              className="px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cohorts
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
