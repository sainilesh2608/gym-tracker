import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { StreakCard } from '../components/StreakCard';
import { CheckInButton } from '../components/CheckInButton';
import { CheckInHistory } from '../components/CheckInHistory';
import { CalendarHeatmap } from '../components/CalendarHeatmap';
import { RoutineSetup } from '../components/RoutineSetup';
import { checkinAPI, statsAPI } from '../services/api';
import { getTodayString, getDayOfWeek } from '../utils/dates';

export const Dashboard = () => {
  const { user, logout, updateRoutine } = useAuth();
  const [stats, setStats] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoutineSetup, setShowRoutineSetup] = useState(false);
  const [savingRoutine, setSavingRoutine] = useState(false);

  // Load stats and check-ins on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const statsResponse = await statsAPI.getStats();
      setStats(statsResponse.stats);
      setCheckIns(statsResponse.last7Days);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (date, status, notes) => {
    try {
      const response = await checkinAPI.create({ date, status, notes });
      // Update stats locally
      setStats(response.stats);
      // Reload to get updated check-ins
      await loadData();
    } catch (error) {
      console.error('Check-in error:', error);
      alert(error.message || 'Failed to check in');
    }
  };

  const handleUpdateRoutine = async (workoutDays) => {
    try {
      setSavingRoutine(true);
      await updateRoutine(workoutDays);
      setShowRoutineSetup(false);
      // Refresh stats as discipline score might change
      await loadData();
    } catch (error) {
      console.error('Update routine error:', error);
      alert(error.message || 'Failed to update routine');
    } finally {
      setSavingRoutine(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <p className="text-gray-300 text-lg">Loading...</p>
      </div>
    );
  }

  const lastCheckIn = checkIns.length > 0 ? checkIns[0] : null;

  return (
    <div className="min-h-screen bg-dark">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StreakCard
            label="Current Streak"
            value={stats?.currentStreak || 0}
            icon="🔥"
            color="bg-orange-900"
          />
          <StreakCard
            label="Longest Streak"
            value={stats?.longestStreak || 0}
            icon="🏆"
            color="bg-yellow-900"
          />
          <StreakCard
            label="Active Days"
            value={stats?.totalActiveDays || 0}
            icon="📅"
            color="bg-purple-900"
          />
          <StreakCard
            label="Discipline Score"
            value={`${stats?.disciplineScore || 0}%`}
            icon="⚡"
            color="bg-pink-900"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Check-In Button */}
            <CheckInButton
              onCheckIn={handleCheckIn}
              workoutDays={user?.workoutDays || []}
              lastCheckIn={lastCheckIn}
            />

            {/* Calendar Heatmap */}
            <CalendarHeatmap
              checkIns={checkIns}
              workoutDays={user?.workoutDays || []}
            />

            {/* Check-In History */}
            <CheckInHistory
              checkIns={checkIns}
              workoutDays={user?.workoutDays || []}
              limit={10}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Routine Setup */}
            {!showRoutineSetup ? (
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  Your Routine
                </h3>
                <div className="mb-4">
                  <p className="text-gray-300 text-sm mb-2">
                    <strong>Workout Days ({user?.workoutDays?.length || 0}):</strong>
                  </p>
                  <p className="text-gray-400">
                    {user?.workoutDays
                      ?.map((day) => {
                        const days = [
                          'Sun',
                          'Mon',
                          'Tue',
                          'Wed',
                          'Thu',
                          'Fri',
                          'Sat',
                        ];
                        return days[day];
                      })
                      .join(', ')}
                  </p>
                </div>
                <button
                  onClick={() => setShowRoutineSetup(true)}
                  className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-2 rounded"
                >
                  Edit Routine
                </button>
              </div>
            ) : (
              <RoutineSetup
                currentWorkoutDays={user?.workoutDays || []}
                onSave={handleUpdateRoutine}
                loading={savingRoutine}
              />
            )}

            {/* Info Card */}
            <div className="bg-blue-900 rounded-lg p-6">
              <h4 className="text-lg font-bold text-white mb-3">💡 How It Works</h4>
              <ul className="text-sm text-gray-300 space-y-2">
                <li>✅ <strong>Worked Out:</strong> You completed the workout</li>
                <li>🛌 <strong>Rest Day:</strong> You rested</li>
                <li>❌ <strong>Missed:</strong> You missed a workout</li>
                <li className="pt-2">
                  Streaks continue when you follow your routine correctly. They
                  only break when you miss a planned workout day!
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
