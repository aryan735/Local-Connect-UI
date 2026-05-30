import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/services': 'Services',
  '/services/create': 'Create Service',
  '/bookings': 'Bookings',
  '/providers': 'Providers',
  '/profile': 'My Profile',
  '/admin': 'Admin Panel',
  '/admin/users': 'Manage Users',
  '/admin/bookings': 'All Bookings',
};

export const TopBar: React.FC = () => {
  const { pathname } = useLocation();
  const { user } = useAuthStore();

  const title = ROUTE_TITLES[pathname] ?? 'LocalConnect';

  return (
    <header className="h-10 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
      <h2 className="text-xs font-semibold text-slate-900">{title}</h2>
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
        {user && (
          <div className="flex items-center gap-1.5">
            <div className="h-6 w-6 bg-blue-600 flex items-center justify-center">
              <span className="text-white text-xs font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-xs text-slate-700 font-medium">{user.name}</span>
          </div>
        )}
      </div>
    </header>
  );
};
