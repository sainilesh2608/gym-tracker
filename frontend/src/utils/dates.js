/**
 * Get day name from day number
 * @param {number} day - 0-6 (0 = Sunday)
 */
export const getDayName = (day) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[day];
};

/**
 * Get full day name
 */
export const getFullDayName = (day) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[day];
};

/**
 * Convert date string to day of week
 * @param {string} dateStr - YYYY-MM-DD format
 */
export const getDayOfWeek = (dateStr) => {
  const date = new Date(dateStr);
  return date.getUTCDay();
};

/**
 * Format date for display
 */
export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get date string in YYYY-MM-DD format
 */
export const getDateString = (date = new Date()) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayString = () => {
  return getDateString(new Date());
};

/**
 * Get yesterday's date
 */
export const getYesterdayString = () => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - 1);
  return getDateString(date);
};

/**
 * Get date range for calendar (last 90 days or custom)
 */
export const getDateRange = (days = 90) => {
  const range = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - i);
    range.push(getDateString(date));
  }
  return range;
};
