import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getEventTypeColor(eventType: string): string {
  const colors: Record<string, string> = {
    SESSION: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    RITUAL: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    CONFLICT: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    CELEBRATION: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    OTHER: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  };
  return colors[eventType] || colors.OTHER;
}

export function getImpactColor(score: number): string {
  if (score >= 3) return 'text-green-600 dark:text-green-400';
  if (score >= 1) return 'text-green-500 dark:text-green-500';
  if (score <= -3) return 'text-red-600 dark:text-red-400';
  if (score <= -1) return 'text-red-500 dark:text-red-500';
  return 'text-gray-500 dark:text-gray-400';
}
