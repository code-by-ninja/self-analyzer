import React from 'react';
import { GreetingCard } from './GreetingCard';
import { WeeklyProductivityChart } from './WeeklyProductivityChart';
import { TodayTasksCard } from './TodayTasksCard';
import { HabitsQuickGrid } from './HabitsQuickGrid';
import { ActiveProjectsCard } from './ActiveProjectsCard';
import { UpcomingEventsCard } from './UpcomingEventsCard';

export function DashboardView() {
  return (
    <div className="space-y-6">
      {/* Dynamic Greeting & Tri-metric progress */}
      <GreetingCard />

      {/* Main Weekly Activity & Focus Chart */}
      <WeeklyProductivityChart />

      {/* Dashboard 4-Card Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TodayTasksCard />
        <HabitsQuickGrid />
        <ActiveProjectsCard />
        <UpcomingEventsCard />
      </div>
    </div>
  );
}
