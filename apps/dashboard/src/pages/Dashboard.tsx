import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { StatCard, Card, Badge, Spinner } from '@core-ui/index';
import { servicesApi } from '../api/services';
import { bookingsApi } from '../api/bookings';
import { usersApi } from '../api/users';
import { useAuthStore } from '../store/auth';
import type { BookingStatus, ServiceCategory } from '../types';
import { CATEGORY_LABELS } from '../types';

const STATUS_VARIANT: Record<BookingStatus, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  REQUESTED: 'warning',
  ACCEPTED: 'info',
  CONFIRMED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'danger',
  COMPLETED: 'success',
};

export const Dashboard: React.FC = () => {
  const { user, isProvider, isAdmin } = useAuthStore();

  const { data: services = [], isLoading: loadingServices } = useQuery({
    queryKey: ['services'],
    queryFn: servicesApi.getAll,
  });

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: bookingsApi.getMyBookings,
  });

  const { data: providers = [], isLoading: loadingProviders } = useQuery({
    queryKey: ['providers'],
    queryFn: usersApi.getAllProviders,
  });

  const activeBookings = bookings.filter(
    (b) => b.status === 'REQUESTED' || b.status === 'ACCEPTED'
  ).length;

  const categoryCounts = services.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] ?? 0) + 1;
    return acc;
  }, {});

  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Here's what's happening on LocalConnect today.
          </p>
        </div>
        {!isProvider() && !isAdmin() && (
          <Link
            to="/services"
            className="text-xs text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 font-medium transition-colors"
          >
            Browse Services
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Services"
          value={loadingServices ? '—' : services.length}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeWidth={1.75} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
        />
        <StatCard
          label="My Bookings"
          value={loadingBookings ? '—' : bookings.length}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeWidth={1.75} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Active Bookings"
          value={loadingBookings ? '—' : activeBookings}
          changeType={activeBookings > 0 ? 'positive' : 'neutral'}
          change={activeBookings > 0 ? 'Awaiting action' : 'None pending'}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeWidth={1.75} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Providers"
          value={loadingProviders ? '—' : providers.length}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="square" strokeWidth={1.75} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Bookings */}
        <Card>
          <Card.Header
            title="Recent Bookings"
            action={
              <Link to="/bookings" className="text-xs text-blue-600 hover:underline">
                View all
              </Link>
            }
          />
          <Card.Body>
            {loadingBookings ? (
              <div className="flex justify-center py-6">
                <Spinner />
              </div>
            ) : bookings.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No bookings yet.</p>
            ) : (
              <ul className="space-y-2">
                {bookings.slice(0, 5).map((b) => (
                  <li key={b.bookingId} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900 truncate">
                        Booking #{b.bookingId.slice(-8)}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {b.bookingTime
                          ? new Date(b.bookingTime).toLocaleDateString('en-IN')
                          : 'Pending'}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[b.status]} dot>
                      {b.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card.Body>
        </Card>

        {/* Top Categories */}
        <Card>
          <Card.Header
            title="Services by Category"
            action={
              <Link to="/services" className="text-xs text-blue-600 hover:underline">
                Browse all
              </Link>
            }
          />
          <Card.Body>
            {loadingServices ? (
              <div className="flex justify-center py-6">
                <Spinner />
              </div>
            ) : topCategories.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No services available.</p>
            ) : (
              <ul className="space-y-2">
                {topCategories.map(([cat, count]) => (
                  <li key={cat} className="flex items-center justify-between gap-3">
                    <Link
                      to={`/services?category=${cat}`}
                      className="text-xs font-medium text-slate-700 hover:text-blue-600"
                    >
                      {CATEGORY_LABELS[cat as ServiceCategory] ?? cat}
                    </Link>
                    <span className="text-xs text-slate-400">{count} service{count > 1 ? 's' : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};
