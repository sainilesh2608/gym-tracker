import React from 'react';
import { formatDate } from '../utils/dates';

/**
 * Calendar Heatmap Component
 * Displays a GitHub-style calendar heatmap for the last 90 days
 * Colors:
 * - Green (#10b981): Workout completed
 * - Blue (#3b82f6): Rest day (valid)
 * - Red (#ef4444): Missed workout day
 * - Gray (#374151): No data
 */
export const CalendarHeatmap = ({ checkIns, workoutDays }) => {
  const getDateRange = (days = 90) => {
    const range = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() - i);
      range.push(date);
    }
    return range;
  };

  const getCheckInStatus = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return checkIns.find((c) => c.date === dateStr);
  };

  const getStatusColor = (checkIn, dayOfWeek) => {
    if (!checkIn) return 'bg-gray-700'; // No check-in

    if (checkIn.status === 'workout') {
      return checkIn.isCorrect ? 'bg-green-600' : 'bg-red-600';
    } else if (checkIn.status === 'rest') {
      return checkIn.isCorrect ? 'bg-blue-600' : 'bg-red-600';
    } else if (checkIn.status === 'missed') {
      return 'bg-red-600';
    }

    return 'bg-gray-700';
  };

  const getTooltip = (checkIn, date) => {
    if (!checkIn) {
      return `No check-in on ${formatDate(date.toISOString().split('T')[0])}`;
    }

    const statusText = {
      workout: '✅ Worked Out',
      rest: '🛌 Rest Day',
      missed: '❌ Missed',
    }[checkIn.status];

    return `${statusText} on ${formatDate(checkIn.date)}`;
  };

  const dates = getDateRange(90);

  // Group dates by week
  const weeks = [];
  let currentWeek = [];

  for (const date of dates) {
    const dayOfWeek = date.getUTCDay();
    currentWeek.push(date);

    if (dayOfWeek === 6 || date === dates[dates.length - 1]) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">90-Day Calendar</h3>

      <div className="overflow-x-auto">
        <div className="flex gap-1" style={{ minWidth: 'max-content' }}>
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-1">
              {week.map((date, dayIdx) => {
                const checkIn = getCheckInStatus(date);
                const dayOfWeek = date.getUTCDay();
                const status = getCheckInStatus(date);

                return (
                  <div
                    key={dayIdx}
                    title={getTooltip(status, date)}
                    className={`w-3 h-3 rounded ${getStatusColor(
                      status,
                      dayOfWeek
                    )} hover:ring-2 hover:ring-white cursor-pointer transition-all`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-4 text-xs text-gray-300">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-600 rounded" />
          <span>Workout</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-600 rounded" />
          <span>Rest</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-600 rounded" />
          <span>Missed</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-700 rounded" />
          <span>No Data</span>
        </div>
      </div>
    </div>
  );
};
