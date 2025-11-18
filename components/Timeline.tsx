'use client';

import { formatDate, getEventTypeColor, getImpactColor } from '@/lib/utils';

type Event = {
  id: string;
  ts: string;
  eventType: string;
  summaryMarkdown: string;
  impactScore: number;
};

type Milestone = {
  id: string;
  title: string;
  descriptionMarkdown: string | null;
  targetDate: string | null;
  orderIndex: number;
  eventAnnotations: Event[];
};

type TimelineProps = {
  milestones: Milestone[];
  unassignedEvents: Event[];
};

export default function Timeline({ milestones, unassignedEvents }: TimelineProps) {
  return (
    <div className="space-y-8">
      {milestones.map((milestone, index) => (
        <div key={milestone.id} className="relative">
          {/* Connection line */}
          {index < milestones.length - 1 && (
            <div className="absolute left-6 top-24 w-0.5 h-full bg-gray-300 dark:bg-gray-700" />
          )}

          {/* Milestone card */}
          <div className="flex gap-4">
            {/* Milestone indicator */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm z-10">
                {index + 1}
              </div>
              {milestone.targetDate && (
                <div className="mt-2 text-xs text-gray-500 text-center">
                  {formatDate(milestone.targetDate)}
                </div>
              )}
            </div>

            {/* Milestone content */}
            <div className="flex-1 pb-8">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-2">{milestone.title}</h3>
                {milestone.descriptionMarkdown && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {milestone.descriptionMarkdown}
                  </p>
                )}

                {/* Events associated with this milestone */}
                {milestone.eventAnnotations.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Events ({milestone.eventAnnotations.length})
                    </h4>
                    <div className="space-y-2">
                      {milestone.eventAnnotations.map((event) => (
                        <div
                          key={event.id}
                          className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span
                              className={`px-2 py-1 rounded text-xs ${getEventTypeColor(
                                event.eventType
                              )}`}
                            >
                              {event.eventType}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDate(event.ts)}
                            </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-2">
                            {event.summaryMarkdown}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">Impact:</span>
                            <span
                              className={`text-xs font-semibold ${getImpactColor(
                                event.impactScore
                              )}`}
                            >
                              {event.impactScore > 0 ? '+' : ''}
                              {event.impactScore}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Unassigned events */}
      {unassignedEvents.length > 0 && (
        <div className="relative">
          <div className="flex gap-4">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center text-white text-xl">
                •••
              </div>
            </div>

            <div className="flex-1">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-4">Other Events</h3>
                <div className="space-y-2">
                  {unassignedEvents.map((event) => (
                    <div
                      key={event.id}
                      className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded text-xs ${getEventTypeColor(
                            event.eventType
                          )}`}
                        >
                          {event.eventType}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(event.ts)}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-2">
                        {event.summaryMarkdown}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Impact:</span>
                        <span
                          className={`text-xs font-semibold ${getImpactColor(
                            event.impactScore
                          )}`}
                        >
                          {event.impactScore > 0 ? '+' : ''}
                          {event.impactScore}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
