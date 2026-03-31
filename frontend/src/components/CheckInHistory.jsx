import React from 'react';
import { getDayName, formatDate } from '../utils/dates';

export const CheckInHistory = ({ checkIns, workoutDays, limit = 14 }) => {
  const getStatusDisplay = (status) => {
    const displays = {
      workout: { icon: '✅', label: 'Worked Out', color: 'bg-green-900' },
      rest: { icon: '🛌', label: 'Rest Day', color: 'bg-blue-900' },
      missed: { icon: '❌', label: 'Missed', color: 'bg-red-900' },
    };
    return displays[status] || displays.missed;
  };

  const getCorrectnessBadge = (isCorrect) => {
    return isCorrect ? (
      <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
        Correct
      </span>
    ) : (
      <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">
        Incorrect
      </span>
    );
  };

  const recentCheckIns = checkIns.slice(0, limit);

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Recent Check-ins</h3>

      {recentCheckIns.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No check-ins yet</p>
      ) : (
        <div className="space-y-3">
          {recentCheckIns.map((checkIn) => {
            const display = getStatusDisplay(checkIn.status);
            const date = new Date(checkIn.date);
            const dayOfWeek = date.getUTCDay();

            return (
              <div
                key={checkIn._id}
                className={`${display.color} rounded p-4 flex justify-between items-center`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{display.icon}</span>
                    <div>
                      <p className="text-white font-semibold">
                        {display.label}
                      </p>
                      <p className="text-xs text-gray-300">
                        {formatDate(checkIn.date)} ({getDayName(dayOfWeek)})
                      </p>
                      {checkIn.notes && (
                        <p className="text-xs text-gray-400 mt-1">
                          Note: {checkIn.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {getCorrectnessBadge(checkIn.isCorrect)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
