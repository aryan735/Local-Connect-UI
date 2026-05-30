import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader, Table, Badge, Button, Tabs, TabList, Tab, TabPanel, ConfirmModal, Alert, Spinner } from '@core-ui/index';
import { bookingsApi } from '../../api/bookings';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';
import type { BookingResponse, BookingStatus } from '../../types';

const STATUS_VARIANT: Record<BookingStatus, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  REQUESTED: 'warning',
  ACCEPTED: 'info',
  CONFIRMED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'danger',
  COMPLETED: 'success',
};

export const BookingsList: React.FC = () => {
  const { user, isProvider, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();

  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [respondTarget, setRespondTarget] = useState<BookingResponse | null>(null);
  const [respondStatus, setRespondStatus] = useState<'ACCEPTED' | 'REJECTED'>('ACCEPTED');
  const [payTarget, setPayTarget] = useState<BookingResponse | null>(null);
  const [actionError, setActionError] = useState('');

  const { data: myBookings = [], isLoading: loadingMine } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: bookingsApi.getMyBookings,
  });

  const { data: providerBookings = [], isLoading: loadingProvider } = useQuery({
    queryKey: ['provider-bookings'],
    queryFn: bookingsApi.getProviderBookings,
    enabled: isProvider() || isAdmin(),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      setCancelTarget(null);
    },
    onError: (err) => setActionError(extractError(err)),
  });

  const respondMutation = useMutation({
    mutationFn: () => {
      if (!respondTarget) throw new Error('No target');
      return bookingsApi.respond({ ...respondTarget, status: respondStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider-bookings'] });
      setRespondTarget(null);
    },
    onError: (err) => setActionError(extractError(err)),
  });

  const payMutation = useMutation({
    mutationFn: () => {
      if (!payTarget || !user) throw new Error('Missing data');
      return bookingsApi.pay({ bookingId: payTarget.bookingId, providerId: payTarget.providerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      setPayTarget(null);
    },
    onError: (err) => setActionError(extractError(err)),
  });

  const bookingColumns = (isProviderView: boolean) => [
    {
      key: 'bookingId',
      header: 'Booking ID',
      render: (v: unknown) => (
        <Link to={`/bookings/${v}`} className="text-blue-600 hover:underline font-medium">
          #{String(v).slice(-8)}
        </Link>
      ),
    },
    { key: 'serviceId', header: 'Service ID', render: (v: unknown) => <span className="text-slate-500">#{String(v).slice(-8)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (v: unknown) => (
        <Badge variant={STATUS_VARIANT[v as BookingStatus]} dot>
          {String(v)}
        </Badge>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (v: unknown) => (
        <Badge variant={v === 'PAID' ? 'success' : 'warning'}>
          {v ? String(v) : 'UNPAID'}
        </Badge>
      ),
    },
    {
      key: 'bookingTime',
      header: 'Booked At',
      render: (v: unknown) =>
        v ? new Date(String(v)).toLocaleDateString('en-IN') : '—',
    },
    {
      key: 'bookingId',
      header: 'Actions',
      render: (_v: unknown, row: unknown) => {
        const b = row as BookingResponse;
        return (
          <div className="flex gap-1.5">
            {!isProviderView && b.status === 'REQUESTED' && (
              <Button
                size="sm"
                variant="danger"
                onClick={(e) => { e.stopPropagation(); setCancelTarget(b.bookingId); }}
              >
                Cancel
              </Button>
            )}
            {!isProviderView && b.status === 'ACCEPTED' && b.paymentStatus !== 'PAID' && (
              <Button
                size="sm"
                variant="primary"
                onClick={(e) => { e.stopPropagation(); setPayTarget(b); }}
              >
                Pay
              </Button>
            )}
            {isProviderView && b.status === 'REQUESTED' && (
              <>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRespondStatus('ACCEPTED');
                    setRespondTarget(b);
                  }}
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRespondStatus('REJECTED');
                    setRespondTarget(b);
                  }}
                >
                  Reject
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Bookings"
        subtitle="Manage all your service bookings"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Bookings' }]}
      />

      {actionError && (
        <Alert variant="error" onClose={() => setActionError('')}>
          {actionError}
        </Alert>
      )}

      <Tabs defaultTab="mine">
        <TabList>
          <Tab id="mine">My Bookings</Tab>
          {(isProvider() || isAdmin()) && <Tab id="provider">Provider Bookings</Tab>}
        </TabList>

        <TabPanel id="mine" className="pt-4">
          {loadingMine ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : (
            <Table
              columns={bookingColumns(false)}
              data={myBookings}
              rowKey={(r) => r.bookingId}
              emptyText="You haven't made any bookings yet."
            />
          )}
        </TabPanel>

        {(isProvider() || isAdmin()) && (
          <TabPanel id="provider" className="pt-4">
            {loadingProvider ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : (
              <Table
                columns={bookingColumns(true)}
                data={providerBookings}
                rowKey={(r) => r.bookingId}
                emptyText="No bookings assigned to you yet."
              />
            )}
          </TabPanel>
        )}
      </Tabs>

      <ConfirmModal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget)}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, Cancel"
        confirmVariant="danger"
        loading={cancelMutation.isPending}
      />

      <ConfirmModal
        open={!!respondTarget}
        onClose={() => setRespondTarget(null)}
        onConfirm={() => respondMutation.mutate()}
        title={respondStatus === 'ACCEPTED' ? 'Accept Booking' : 'Reject Booking'}
        message={
          respondStatus === 'ACCEPTED'
            ? 'Accept this booking request? The customer will be notified.'
            : 'Reject this booking request? The customer will be notified.'
        }
        confirmLabel={respondStatus === 'ACCEPTED' ? 'Accept' : 'Reject'}
        confirmVariant={respondStatus === 'ACCEPTED' ? 'primary' : 'danger'}
        loading={respondMutation.isPending}
      />

      <ConfirmModal
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        onConfirm={() => payMutation.mutate()}
        title="Confirm Payment"
        message={`Confirm payment for booking #${payTarget?.bookingId.slice(-8)}? The booking will be marked as paid and confirmed.`}
        confirmLabel="Pay Now"
        loading={payMutation.isPending}
      />
    </div>
  );
};
