import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader, Card, Badge, Spinner, Alert } from '@core-ui/index';
import { bookingsApi } from '../../api/bookings';
import type { BookingStatus } from '../../types';

const STATUS_VARIANT: Record<BookingStatus, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  REQUESTED: 'warning',
  ACCEPTED: 'info',
  CONFIRMED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'danger',
  COMPLETED: 'success',
};

const TIMELINE: BookingStatus[] = ['REQUESTED', 'ACCEPTED', 'CONFIRMED', 'COMPLETED'];

export const BookingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: booking, isLoading, isError } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.getStatus(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !booking) {
    return <Alert variant="error">Could not load booking details.</Alert>;
  }

  const timelineStep = TIMELINE.indexOf(booking.status);

  return (
    <div className="max-w-lg space-y-4">
      <PageHeader
        title={`Booking #${booking.bookingId.slice(-8)}`}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Bookings', href: '/bookings' },
          { label: `#${booking.bookingId.slice(-8)}` },
        ]}
      />

      <Card>
        <Card.Header
          title="Booking Status"
          action={<Badge variant={STATUS_VARIANT[booking.status]} dot>{booking.status}</Badge>}
        />
        <Card.Body>
          {/* Timeline */}
          <div className="flex items-center gap-0 mb-6">
            {TIMELINE.map((step, i) => {
              const done = timelineStep >= i;
              const isCancelled = booking.status === 'CANCELLED' || booking.status === 'REJECTED';
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={[
                        'h-6 w-6 flex items-center justify-center text-[10px] font-bold',
                        done && !isCancelled ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500',
                        isCancelled && i === timelineStep ? 'bg-red-500 text-white' : '',
                      ].join(' ')}
                    >
                      {done && !isCancelled ? '✓' : i + 1}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 whitespace-nowrap">{step}</span>
                  </div>
                  {i < TIMELINE.length - 1 && (
                    <div className={['flex-1 h-0.5 mb-5', done && !isCancelled ? 'bg-blue-600' : 'bg-slate-200'].join(' ')} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <dt className="text-[10px] text-slate-400 uppercase tracking-wide">Booking ID</dt>
              <dd className="text-xs font-medium text-slate-900">{booking.bookingId}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-slate-400 uppercase tracking-wide">Service ID</dt>
              <dd className="text-xs font-medium text-slate-900">{booking.serviceId}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-slate-400 uppercase tracking-wide">Payment</dt>
              <dd>
                <Badge variant={booking.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                  {booking.paymentStatus ?? 'UNPAID'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-slate-400 uppercase tracking-wide">Booked At</dt>
              <dd className="text-xs text-slate-700">
                {booking.bookingTime
                  ? new Date(booking.bookingTime).toLocaleString('en-IN')
                  : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-slate-400 uppercase tracking-wide">Provider</dt>
              <dd>
                <Link to={`/providers/${booking.providerId}`} className="text-xs text-blue-600 hover:underline">
                  View Provider
                </Link>
              </dd>
            </div>
          </dl>
        </Card.Body>
        <Card.Footer>
          <Link to="/bookings" className="text-xs text-blue-600 hover:underline">
            ← Back to Bookings
          </Link>
        </Card.Footer>
      </Card>
    </div>
  );
};
