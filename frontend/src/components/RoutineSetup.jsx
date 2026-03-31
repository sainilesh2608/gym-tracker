import React from 'react';
import { getDayName, getFullDayName } from '../utils/dates';

export const RoutineSetup = ({ currentWorkoutDays, onSave, loading = false }) => {
  const [selectedDays, setSelectedDays] = React.useState(currentWorkoutDays);

  const days = [
    { value: 0, name: 'Sunday' },
    { value: 1, name: 'Monday' },
    { value: 2, name: 'Tuesday' },
    { value: 3, name: 'Wednesday' },
    { value: 4, name: 'Thursday' },
    { value: 5, name: 'Friday' },
    { value: 6, name: 'Saturday' },
  ];

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = () => {
    if (selectedDays.length === 0) {
      alert('Please select at least one workout day');
      return;
    }
    onSave(selectedDays);
  };

  const workoutDaysCount = selectedDays.length;
  const restDaysCount = 7 - workoutDaysCount;

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Your Workout Routine</h3>

      <p className="text-gray-300 mb-4">
        Select the days you plan to work out. The app will help you maintain
        consistency!
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {days.map(({ value, name }) => (
          <button
            key={value}
            onClick={() => toggleDay(value)}
            className={`p-3 rounded font-semibold transition-all ${
              selectedDays.includes(value)
                ? 'bg-primary text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {name.slice(0, 3)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-700 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Workout Days</p>
          <p className="text-3xl font-bold text-primary">{workoutDaysCount}</p>
        </div>
        <div className="bg-gray-700 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Rest Days</p>
          <p className="text-3xl font-bold text-blue-400">{restDaysCount}</p>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 rounded disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Save Routine'}
      </button>
    </div>
  );
};
