import React, { useState, useMemo } from 'react';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { useLifeOS } from '../../context/LifeOSContext';
import { CalendarEvent, Task, Project } from '../../types';
import { EventModal } from './EventModal';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Calendar as CalendarIcon,
  CheckSquare,
  FolderKanban,
} from 'lucide-react';

type CalendarMode = 'month' | 'week' | 'day' | 'agenda';

function getEventTextColor(background: string): string {
  const match = /^#([0-9a-f]{6})$/i.exec(background || '');
  if (!match) return '#ffffff';
  const value = match[1];
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const [r, g, b] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;
  return darkContrast >= whiteContrast ? '#111827' : '#ffffff';
}

export function CalendarView() {
  const { data, domainFilter } = useLifeOS();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('month');
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [clickedDateStr, setClickedDateStr] = useState<string>('');

  // Filter events, tasks, and projects according to domainFilter
  const filteredEvents = useMemo(() => {
    return data.events.filter((e) => domainFilter === 'all' || e.context === domainFilter);
  }, [data.events, domainFilter]);

  const filteredTasks = useMemo(() => {
    return data.tasks.filter((t) => (domainFilter === 'all' || t.context === domainFilter) && !!t.dueDate);
  }, [data.tasks, domainFilter]);

  const filteredProjects = useMemo(() => {
    return data.projects.filter((p) => (domainFilter === 'all' || p.context === domainFilter) && !!p.deadline);
  }, [data.projects, domainFilter]);

  // Navigation handlers
  const handlePrev = () => {
    if (calendarMode === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (calendarMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subDays(currentDate, 1));
  };

  const handleNext = () => {
    if (calendarMode === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (calendarMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDayClick = (dateStr: string) => {
    setClickedDateStr(dateStr);
    setSelectedEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEventClick = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setClickedDateStr(event.startDate);
    setIsEventModalOpen(true);
  };

  // Month grid days calculation
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const monthDays = eachDayOfInterval({ start: startDate, end: endDate });

  // Week days calculation
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Get items for a specific date
  const getItemsForDate = (d: Date) => {
    const dStr = format(d, 'yyyy-MM-dd');
    const dayEvents = filteredEvents.filter((e) => e.startDate <= dStr && e.endDate >= dStr);
    const dayTasks = filteredTasks.filter((t) => t.dueDate === dStr);
    const dayProjects = filteredProjects.filter((p) => p.deadline === dStr);
    return { dayEvents, dayTasks, dayProjects };
  };

  // Agenda view items (sorted next 30 days)
  const agendaDates = useMemo(() => {
    const datesMap: Record<string, { events: CalendarEvent[]; tasks: Task[]; projects: Project[] }> = {};

    filteredEvents.forEach((ev) => {
      const eventStart = parseISO(ev.startDate);
      const eventEnd = parseISO(ev.endDate || ev.startDate);
      if (
        Number.isNaN(eventStart.getTime()) || Number.isNaN(eventEnd.getTime()) ||
        eventEnd < eventStart || eventEnd.getTime() - eventStart.getTime() > 366 * 24 * 60 * 60 * 1000
      ) return;
      eachDayOfInterval({ start: eventStart, end: eventEnd }).forEach((day) => {
        const dateKey = format(day, 'yyyy-MM-dd');
        if (!datesMap[dateKey]) datesMap[dateKey] = { events: [], tasks: [], projects: [] };
        datesMap[dateKey].events.push(ev);
      });
    });

    filteredTasks.forEach((t) => {
      if (t.dueDate) {
        if (!datesMap[t.dueDate]) datesMap[t.dueDate] = { events: [], tasks: [], projects: [] };
        datesMap[t.dueDate].tasks.push(t);
      }
    });

    filteredProjects.forEach((p) => {
      if (p.deadline) {
        if (!datesMap[p.deadline]) datesMap[p.deadline] = { events: [], tasks: [], projects: [] };
        datesMap[p.deadline].projects.push(p);
      }
    });

    return Object.keys(datesMap)
      .sort()
      .map((dateStr) => ({
        dateStr,
        ...datesMap[dateStr],
      }));
  }, [filteredEvents, filteredTasks, filteredProjects]);

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Schedule & Integrated Calendar
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Unified view of calendar meetings, focus blocks, task deadlines, and project targets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedEvent(null);
            setClickedDateStr(format(currentDate, 'yyyy-MM-dd'));
            setIsEventModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Event</span>
        </button>
      </div>

      {/* Navigation & Mode Switcher Bar */}
      <div className="aether-calendar-toolbar flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        {/* Date navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className="px-2.5 py-1 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            Today
          </button>
          <div className="flex items-center">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 rounded-l-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 rounded-r-lg border-y border-r border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <span className="text-xs font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-100 ml-2">
            {format(currentDate, calendarMode === 'day' ? 'EEEE, MMMM d, yyyy' : 'MMMM yyyy')}
          </span>
        </div>

        {/* Calendar Mode Tabs */}
        <div className="aether-calendar-modes flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
          {(['month', 'week', 'day', 'agenda'] as CalendarMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCalendarMode(mode)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                calendarMode === mode
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Main Calendar Render */}
      {calendarMode === 'month' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-xs">
          {/* Day of Week Headers */}
          <div className="aether-calendar-weekdays grid grid-cols-7 border-b border-neutral-200 dark:border-neutral-800 text-center py-2 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider bg-neutral-50/60 dark:bg-neutral-850">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Month Day Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-neutral-200 dark:divide-neutral-800">
            {monthDays.map((d) => {
              const dStr = format(d, 'yyyy-MM-dd');
              const isCurrentMonth = isSameMonth(d, currentDate);
              const isCurrentDay = isToday(d);
              const { dayEvents, dayTasks, dayProjects } = getItemsForDate(d);

              return (
                <div
                  key={dStr}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open events for ${format(d, 'EEEE, MMMM d, yyyy')}`}
                  onClick={() => handleDayClick(dStr)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleDayClick(dStr);
                    }
                  }}
                  className={`aether-calendar-day min-h-[105px] p-2 transition-colors cursor-pointer group ${
                    isCurrentMonth ? 'bg-white dark:bg-neutral-900' : 'aether-calendar-day--outside bg-neutral-50/70 dark:bg-neutral-950/50'
                  } hover:bg-neutral-50/80 dark:hover:bg-neutral-850/80`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`aether-calendar-date text-xs font-mono font-medium inline-flex items-center justify-center w-5 h-5 rounded-full ${
                        isCurrentDay
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold'
                          : 'text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {format(d, 'd')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDayClick(dStr);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 text-[10px]"
                    >
                      +
                    </button>
                  </div>

                  <div className="space-y-1 overflow-hidden">
                    {/* Events */}
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => handleEventClick(e, ev)}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded-sm font-medium text-white transition-opacity hover:opacity-90"
                        style={{ backgroundColor: ev.color, color: getEventTextColor(ev.color) }}
                        title={`${ev.startTime ? ev.startTime + ' ' : ''}${ev.title}`}
                      >
                        {ev.startTime && <span className="opacity-75 mr-1">{ev.startTime}</span>}
                        {ev.title}
                      </div>
                    ))}

                    {/* Task Deadlines */}
                    {dayTasks.slice(0, 1).map((t) => (
                      <div
                        key={t.id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded-sm border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800 flex items-center gap-1"
                        title={`Task Due: ${t.title}`}
                      >
                        <CheckSquare className="w-2.5 h-2.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{t.title}</span>
                      </div>
                    ))}

                    {/* Project Deadlines */}
                    {dayProjects.slice(0, 1).map((p) => (
                      <div
                        key={p.id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center gap-1"
                        title={`Project Deadline: ${p.name}`}
                      >
                        <FolderKanban className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                        <span className="truncate">{p.name}</span>
                      </div>
                    ))}

                    {dayEvents.length + dayTasks.length + dayProjects.length > 3 && (
                      <div className="text-[9px] font-mono text-neutral-400 pl-1">
                        +{dayEvents.length + dayTasks.length + dayProjects.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week View */}
      {calendarMode === 'week' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-xs">
          <div className="grid grid-cols-7 divide-x divide-neutral-200 dark:divide-neutral-800">
            {weekDays.map((d) => {
              const dStr = format(d, 'yyyy-MM-dd');
              const isCurrentDay = isToday(d);
              const { dayEvents, dayTasks, dayProjects } = getItemsForDate(d);

              return (
                <div key={dStr} className="min-h-[420px] p-3 flex flex-col">
                  {/* Day Header */}
                  <div className="text-center pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-3">
                    <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block">
                      {format(d, 'EEE')}
                    </span>
                    <span
                      className={`text-sm font-mono font-bold inline-flex items-center justify-center w-7 h-7 rounded-full mt-1 ${
                        isCurrentDay
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {format(d, 'd')}
                    </span>
                  </div>

                  {/* Day Content */}
                  <div className="space-y-2 flex-1">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => handleEventClick(e, ev)}
                        className="p-2 rounded-lg text-white text-xs cursor-pointer shadow-2xs hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: ev.color, color: getEventTextColor(ev.color) }}
                      >
                        <div className="font-semibold truncate">{ev.title}</div>
                        {ev.startTime && (
                          <div className="text-[10px] opacity-80 font-mono mt-0.5">
                            {ev.startTime} - {ev.endTime || 'Done'}
                          </div>
                        )}
                      </div>
                    ))}

                    {dayTasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80 text-xs"
                      >
                        <div className="flex items-center gap-1.5 text-neutral-500 mb-0.5 text-[10px]">
                          <CheckSquare className="w-3 h-3" />
                          <span>Task Due</span>
                        </div>
                        <div className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {t.title}
                        </div>
                      </div>
                    ))}

                    {dayProjects.map((p) => (
                      <div
                        key={p.id}
                        className="p-2 rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 text-xs"
                      >
                        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-0.5 text-[10px] font-semibold">
                          <FolderKanban className="w-3 h-3" />
                          <span>Project Deadline</span>
                        </div>
                        <div className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {p.name}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDayClick(dStr)}
                    className="mt-3 w-full py-1 text-[11px] text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-md transition-colors"
                  >
                    + Add
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Day View */}
      {calendarMode === 'day' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs max-w-2xl mx-auto">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {format(currentDate, 'EEEE, MMMM d, yyyy')}
              </h3>
              <p className="text-xs text-neutral-500">
                Hourly focus allocations and commitments for the day.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDayClick(format(currentDate, 'yyyy-MM-dd'))}
              className="px-3 py-1.5 text-xs font-medium text-white bg-neutral-900 dark:bg-white dark:text-neutral-900 rounded-lg"
            >
              + Add Event
            </button>
          </div>

          {/* Items on current day */}
          {(() => {
            const { dayEvents, dayTasks, dayProjects } = getItemsForDate(currentDate);
            const total = dayEvents.length + dayTasks.length + dayProjects.length;

            if (total === 0) {
              return (
                <div className="py-12 text-center text-xs text-neutral-400">
                  No events or deadlines for this day. Free schedule!
                </div>
              );
            }

            return (
              <div className="space-y-3">
                {dayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={(e) => handleEventClick(e, ev)}
                    className="p-3.5 rounded-xl text-white cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: ev.color, color: getEventTextColor(ev.color) }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{ev.title}</span>
                      {ev.startTime && (
                        <span className="font-mono text-xs opacity-90">
                          {ev.startTime} - {ev.endTime}
                        </span>
                      )}
                    </div>
                    {ev.description && (
                      <p className="mt-1 text-xs opacity-85">{ev.description}</p>
                    )}
                  </div>
                ))}

                {dayTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-neutral-900 dark:text-neutral-100">
                      <span className="flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-blue-500" />
                        <span>{t.title}</span>
                      </span>
                      <span className="text-neutral-500">{t.dueTime || 'Anytime'}</span>
                    </div>
                  </div>
                ))}

                {dayProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-900 dark:text-amber-200">
                      <span className="flex items-center gap-2">
                        <FolderKanban className="w-4 h-4 text-amber-600" />
                        <span>Project Deadline: {p.name}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* Agenda View */}
      {calendarMode === 'agenda' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs">
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 mb-4">
            Chronological Agenda
          </h3>

          <div className="space-y-6">
            {agendaDates.length === 0 ? (
              <div className="py-8 text-center text-xs text-neutral-400">
                No upcoming events or deadlines recorded.
              </div>
            ) : (
              agendaDates.map(({ dateStr, events: evs, tasks: ts, projects: ps }) => (
                <div key={dateStr} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-neutral-400 uppercase tracking-wider pb-1 border-b border-neutral-100 dark:border-neutral-800">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>{format(parseISO(dateStr), 'EEEE, MMMM d, yyyy')}</span>
                  </div>

                  <div className="space-y-2 pl-4">
                    {evs.map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => handleEventClick(e, ev)}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: ev.color, color: getEventTextColor(ev.color) }}
                          />
                          <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                            {ev.title}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-neutral-400">
                          {ev.startTime ? `${ev.startTime} - ${ev.endTime || 'Done'}` : 'All day'}
                        </span>
                      </div>
                    ))}

                    {ts.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-850"
                      >
                        <div className="flex items-center gap-2 text-xs text-neutral-800 dark:text-neutral-200">
                          <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
                          <span>Task: {t.title}</span>
                        </div>
                        <span className="text-[11px] text-neutral-400 capitalize">{t.priority}</span>
                      </div>
                    ))}

                    {ps.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/30 text-xs font-medium text-amber-900 dark:text-amber-200"
                      >
                        <div className="flex items-center gap-2">
                          <FolderKanban className="w-3.5 h-3.5 text-amber-600" />
                          <span>Project Target: {p.name}</span>
                        </div>
                        <span className="text-[11px] font-mono">Deadline</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Event Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        eventToEdit={selectedEvent}
        defaultDate={clickedDateStr}
      />
    </div>
  );
}
