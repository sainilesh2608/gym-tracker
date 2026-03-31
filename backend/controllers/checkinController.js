import CheckIn from '../models/CheckIn.js';
import User from '../models/User.js';

/**
 * Helper: Calculate is check-in correct based on user's routine
 * @param {Array} workoutDays - User's workout days (0-6)
 * @param {String} date - ISO date string (YYYY-MM-DD)
 * @param {String} status - 'workout', 'rest', or 'missed'
 */
const isCheckInCorrect = (workoutDays, date, status) => {
  const dateObj = new Date(date);
  const dayOfWeek = dateObj.getUTCDay(); // 0-6 (0 = Sunday)

  if (status === 'workout') {
    // Correct if this is a planned workout day
    return workoutDays.includes(dayOfWeek);
  } else if (status === 'rest') {
    // Correct if this is NOT a planned workout day
    return !workoutDays.includes(dayOfWeek);
  } else if (status === 'missed') {
    // Missed is correct if this was a planned workout day
    return workoutDays.includes(dayOfWeek);
  }

  return false;
};

/**
 * Helper: Calculate current streak and stats
 * Streak logic:
 * - Continues if user works out on workout days
 * - Continues if user rests on rest days
 * - Breaks only if user misses a workout day
 */
const calculateStreak = async (userId) => {
  const user = await User.findByPk(userId);
  const checkIns = await CheckIn.findAll({
    where: { userId },
    order: [['date', 'DESC']],
  });

  let currentStreak = 0;
  let longestStreak = 0;
  let totalCorrectDays = 0;

  if (checkIns.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCorrectDays: 0 };
  }

  // Calculate streaks in reverse chronological order (newest first)
  let tempStreak = 0;

  for (let i = 0; i < checkIns.length; i++) {
    const checkIn = checkIns[i];
    const isCorrect = isCheckInCorrect(
      user.workoutDays,
      checkIn.date,
      checkIn.status
    );

    if (isCorrect) {
      tempStreak++;
      totalCorrectDays++;
    } else {
      // Streak breaks on missed day
      if (checkIn.status === 'missed') {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 0;
      }
    }
  }

  // Account for final streak
  longestStreak = Math.max(longestStreak, tempStreak);
  currentStreak = tempStreak;

  return { currentStreak, longestStreak, totalCorrectDays };
};

/**
 * Helper: Calculate discipline score
 */
const calculateDisciplineScore = (totalCorrectDays, totalDays) => {
  if (totalDays === 0) return 0;
  return Math.round((totalCorrectDays / totalDays) * 100);
};

/**
 * Create a check-in
 * POST /api/checkin
 */
export const createCheckIn = async (req, res) => {
  try {
    const { date, status, notes } = req.body;
    const userId = req.user.userId;

    // Validate input
    if (!date || !status) {
      return res
        .status(400)
        .json({ message: 'Date and status are required' });
    }

    if (!['workout', 'rest', 'missed'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be "workout", "rest", or "missed"',
      });
    }

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res
        .status(400)
        .json({ message: 'Date must be in YYYY-MM-DD format' });
    }

    // Get user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if check-in already exists for this date
    const existingCheckIn = await CheckIn.findOne({
      where: { userId, date },
    });
    if (existingCheckIn) {
      return res
        .status(409)
        .json({ message: 'Check-in already exists for this date' });
    }

    // Check if date is not in the future
    const checkInDate = new Date(date);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (checkInDate > today) {
      return res.status(400).json({ message: 'Cannot check-in for future dates' });
    }

    // Calculate if this check-in is correct
    const isCorrect = isCheckInCorrect(user.workoutDays, date, status);

    // Create check-in
    const checkIn = await CheckIn.create({
      userId,
      date,
      status,
      notes: notes || '',
      isCorrect,
    });

    // Recalculate stats
    const { currentStreak, longestStreak, totalCorrectDays } =
      await calculateStreak(userId);
    const allCheckIns = await CheckIn.findAll({ where: { userId } });
    const disciplineScore = calculateDisciplineScore(
      totalCorrectDays,
      allCheckIns.length
    );

    // Update user stats
    await user.update({
      currentStreak,
      longestStreak,
      totalActiveDays: allCheckIns.length,
      disciplineScore,
    });

    res.status(201).json({
      message: 'Check-in created successfully',
      checkIn,
      stats: {
        currentStreak,
        longestStreak,
        totalActiveDays: allCheckIns.length,
        disciplineScore,
      },
    });
  } catch (error) {
    console.error('Create check-in error:', error);
    res.status(500).json({ message: 'Server error creating check-in' });
  }
};

/**
 * Get check-in history
 * GET /api/checkin/history?start=YYYY-MM-DD&end=YYYY-MM-DD
 */
export const getHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { start, end, limit = 30 } = req.query;

    const where = { userId };

    // Filter by date range if provided
    if (start || end) {
      where.date = {};
      if (start) where.date.gte = start;
      if (end) where.date.lte = end;
    }

    const checkIns = await CheckIn.findAll({
      where,
      order: [['date', 'DESC']],
      limit: parseInt(limit),
    });

    res.json({
      message: 'History retrieved successfully',
      count: checkIns.length,
      checkIns,
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error fetching history' });
  }
};

/**
 * Get user stats
 * GET /api/user/stats
 */
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const allCheckIns = await CheckIn.findAll({ where: { userId } });
    const correctCheckIns = allCheckIns.filter((c) => c.isCorrect);

    // Get last 7 days of check-ins
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      last7Days.push(dateStr);
    }

    const last7DaysCheckIns = await CheckIn.findAll({
      where: {
        userId,
        date: last7Days,
      },
    });

    res.json({
      message: 'Stats retrieved successfully',
      stats: {
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        totalActiveDays: user.totalActiveDays,
        disciplineScore: user.disciplineScore,
        totalCheckIns: allCheckIns.length,
        correctCheckIns: correctCheckIns.length,
        workoutDays: user.workoutDays,
      },
      last7Days: last7DaysCheckIns,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

/**
 * Update a check-in (only if same day)
 * PUT /api/checkin/:id
 */
export const updateCheckIn = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const userId = req.user.userId;

    // Validate input
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    if (!['workout', 'rest', 'missed'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be "workout", "rest", or "missed"',
      });
    }

    // Find check-in
    const checkIn = await CheckIn.findByPk(id);
    if (!checkIn) {
      return res.status(404).json({ message: 'Check-in not found' });
    }

    // Verify ownership
    if (checkIn.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get user routine
    const user = await User.findByPk(userId);
    const isCorrect = isCheckInCorrect(user.workoutDays, checkIn.date, status);

    // Update check-in
    await checkIn.update({
      status,
      notes: notes || checkIn.notes,
      isCorrect,
    });

    // Recalculate stats
    const { currentStreak, longestStreak, totalCorrectDays } =
      await calculateStreak(userId);
    const allCheckIns = await CheckIn.findAll({ where: { userId } });
    const disciplineScore = calculateDisciplineScore(
      totalCorrectDays,
      allCheckIns.length
    );

    // Update user stats
    await user.update({
      currentStreak,
      longestStreak,
      totalActiveDays: allCheckIns.length,
      disciplineScore,
    });

    res.json({
      message: 'Check-in updated successfully',
      checkIn,
      stats: {
        currentStreak,
        longestStreak,
        totalActiveDays: allCheckIns.length,
        disciplineScore,
      },
    });
  } catch (error) {
    console.error('Update check-in error:', error);
    res.status(500).json({ message: 'Server error updating check-in' });
  }
};
