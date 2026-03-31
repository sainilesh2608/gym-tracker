import React from 'react';

export const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-gray-900 border-b border-gray-800 py-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">🏋️</div>
          <h1 className="text-xl font-bold text-white">Gym Discipline</h1>
        </div>

        {user && (
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-white font-medium">{user.name}</p>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              className="bg-danger hover:bg-red-600 text-white px-4 py-2 rounded"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
