import React from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { getTodayDateString, formatNiceDate } from '../../utils/dateUtils';
import { Calendar, Clock, ArrowRight, Plus } from 'lucide-react';

export function UpcomingEventsCard() {
  const { data, setCurrentMode, openQuickAdd } = useLifeOS();
  const todayStr = getTodayDateString();

  // Upcoming events today and future
  const upcomingEvents = data.events
    .filter((e) => e.startDate >= todayStr)
    .sort((a, b) => {
      if (a.startDate !== b.startDate) return a.startDate.localeCompare(b.startDate);
      return (a.startTime || '00:00').localeCompare(b.startTime || '00:00');
    })
    .slice(0, 4);

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800/80 mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Upcoming Schedule
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Meetings, focus commitments, and deadlines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd('event')}
          className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title="New event"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5">
        {upcomingEvents.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
            No upcoming events scheduled.
          </div>
        ) : (
          upcomingEvents.map((event) => (
            <div
              key={event.id}
              onClick={() => setCurrentMode('calendar')}
              className="flex items-start gap-3 p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/30 dark:bg-neutral-900/40 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors"
            >
              <div
                className="w-1.5 self-stretch rounded-full shrink-0"
                style={{ backgroundColor: event.color }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {event.title}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400 shrink-0">
                    {formatNiceDate(event.startDate)}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                  {event.startTime && (
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>{event.startTime} - {event.endTime || 'End'}</span>
                    </span>
                  )}
                  <span>·</span>
                  <span className="capitalize">{event.category.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => setCurrentMode('calendar')}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <span>Open full calendar</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
