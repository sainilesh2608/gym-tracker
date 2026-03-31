import React from 'react';

export const StreakCard = ({ label, value, icon, color = 'bg-blue-900' }) => {
  return (
    <div className={`${color} rounded-lg p-6 text-center`}>
      <div className="text-4xl mb-2">{icon}</div>
      <p className="text-gray-300 text-sm font-medium uppercase tracking-wider">
        {label}
      </p>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
    </div>
  );
};
