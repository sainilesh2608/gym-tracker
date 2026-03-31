import React, { useState } from 'react';
import { getTodayString, getDayName, getDayOfWeek } from '../utils/dates';

export const CheckInButton = ({ onCheckIn, workoutDays, lastCheckIn }) => {
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);

  const today = getTodayString();
  const dayOfWeek = new Date().getUTCDay();
  const isWorkoutDay = workoutDays.includes(dayOfWeek);
  const alreadyCheckedIn = lastCheckIn?.date === today;

  const handleCheckIn = async (status) => {
    if (alreadyCheckedIn) {
      alert('You have already checked in today!');
      return;
    }

    setLoading(true);
    try {
      await onCheckIn(today, status, notes);
      setNotes('');
      setShowNotes(false);
    } catch (error) {
      console.error('Check-in error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Today's Check-in</h3>

      <div className="mb-4 p-4 bg-gray-700 rounded">
        <p className="text-gray-300">
          <span className="text-gray-400">Today:</span>{' '}
          <strong className="text-white">{getDayName(dayOfWeek)}</strong>
          {isWorkoutDay ? ' 🏋️ (Workout Day)' : ' 🛌 (Rest Day)'}
        </p>
      </div>

      {alreadyCheckedIn && (
        <div className="mb-4 p-4 bg-yellow-900 rounded text-yellow-200">
          ✅ Already checked in today
        </div>
      )}

      <div className="space-y-3 mb-4">
        <button
          onClick={() => handleCheckIn('workout')}
          disabled={loading || alreadyCheckedIn}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded flex items-center justify-center gap-2 disabled:opacity-50"
        >
          ✅ Worked Out
        </button>

        <button
          onClick={() => handleCheckIn('rest')}
          disabled={loading || alreadyCheckedIn}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded flex items-center justify-center gap-2 disabled:opacity-50"
        >
          🛌 Rest Day
        </button>

        <button
          onClick={() => handleCheckIn('missed')}
          disabled={loading || alreadyCheckedIn}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded flex items-center justify-center gap-2 disabled:opacity-50"
        >
          ❌ Missed
        </button>
      </div>

      <button
        onClick={() => setShowNotes(!showNotes)}
        className="text-primary text-sm hover:underline"
      >
        {showNotes ? 'Hide notes' : 'Add notes (optional)'}
      </button>

      {showNotes && (
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about your day..."
          className="w-full mt-2 h-20 p-3 text-white"
        />
      )}
    </div>
  );
};
