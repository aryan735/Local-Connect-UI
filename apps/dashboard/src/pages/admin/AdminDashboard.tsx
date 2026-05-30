import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader, Card, Table, Badge, Button, Input, Alert, Tabs, TabList, Tab, TabPanel, ConfirmModal, Modal, Select, Spinner } from '@core-ui/index';
import { adminApi } from '../../api/admin';
import { extractError } from '../../api/client';
import type { BookingResponse, BookingStatus, UserRole } from '../../types';

const STATUS_VARIANT: Record<BookingStatus, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  REQUESTED: 'warning', ACCEPTED: 'info', CONFIRMED: 'success',
  REJECTED: 'danger', CANCELLED: 'danger', COMPLETED: 'success',
};

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'USER', label: 'USER' },
  { value: 'PROVIDER', label: 'PROVIDER' },
  { value: 'ADMIN', label: 'ADMIN' },
];

export const AdminDashboard: React.FC = () => {
  const queryClient = useQueryClient();

  // State
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleteTarget, setDeleteTarget] = useState('');
  const [createAdminEmail, setCreateAdminEmail] = useState('');
  const [roleEmail, setRoleEmail] = useState('');
  const [roleValue, setRoleValue] = useState<UserRole>('USER');
  const [providerEmail, setProviderEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [roleModal, setRoleModal] = useState(false);

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: adminApi.getAllBookings,
  });

  const { data: providerServices = [], isLoading: loadingProvSvc, refetch: fetchProvSvc } = useQuery({
    queryKey: ['admin-provider-services', providerEmail],
    queryFn: () => adminApi.getProviderServices(providerEmail),
    enabled: false,
  });

  const deleteMutation = useMutation({
    mutationFn: (email: string) => adminApi.deleteUser(email),
    onSuccess: () => {
      setSuccess(`User "${deleteTarget}" deleted.`);
      setDeleteTarget('');
      setDeleteEmail('');
    },
    onError: (err) => setError(extractError(err)),
  });

  const createAdminMutation = useMutation({
    mutationFn: () => adminApi.createAdmin(createAdminEmail),
    onSuccess: () => {
      setSuccess(`"${createAdminEmail}" promoted to Admin.`);
      setCreateAdminEmail('');
    },
    onError: (err) => setError(extractError(err)),
  });

  const roleMutation = useMutation({
    mutationFn: () => adminApi.updateUserRole(roleEmail, roleValue),
    onSuccess: () => {
      setSuccess(`Role updated to ${roleValue} for "${roleEmail}".`);
      setRoleModal(false);
      setRoleEmail('');
    },
    onError: (err) => setError(extractError(err)),
  });

  const bookingColumns = [
    { key: 'bookingId', header: 'Booking ID', render: (v: unknown) => <span className="font-medium">#{String(v).slice(-8)}</span> },
    { key: 'userId', header: 'User', render: (v: unknown) => <span className="text-slate-500">#{String(v).slice(-8)}</span> },
    { key: 'providerId', header: 'Provider', render: (v: unknown) => <span className="text-slate-500">#{String(v).slice(-8)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (v: unknown) => (
        <Badge variant={STATUS_VARIANT[v as BookingStatus]} dot>{String(v)}</Badge>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (v: unknown) => (
        <Badge variant={v === 'PAID' ? 'success' : 'warning'}>{v ? String(v) : 'UNPAID'}</Badge>
      ),
    },
    {
      key: 'bookingTime',
      header: 'Date',
      render: (v: unknown) => v ? new Date(String(v)).toLocaleDateString('en-IN') : '—',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin Panel"
        subtitle="Platform management — users, bookings, services"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Admin' }]}
      />

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card padding="md">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="text-lg font-bold text-slate-900 mt-0.5">{loadingBookings ? '—' : bookings.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-slate-500">Active Bookings</p>
          <p className="text-lg font-bold text-slate-900 mt-0.5">
            {loadingBookings ? '—' : bookings.filter((b) => b.status === 'REQUESTED' || b.status === 'ACCEPTED').length}
          </p>
        </Card>
      </div>

      <Tabs defaultTab="bookings">
        <TabList>
          <Tab id="bookings">All Bookings</Tab>
          <Tab id="users">User Management</Tab>
          <Tab id="services">Provider Services</Tab>
        </TabList>

        {/* All Bookings */}
        <TabPanel id="bookings" className="pt-4">
          {loadingBookings ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : (
            <Table
              columns={bookingColumns}
              data={bookings}
              rowKey={(r: BookingResponse) => r.bookingId}
              emptyText="No bookings on the platform yet."
            />
          )}
        </TabPanel>

        {/* User Management */}
        <TabPanel id="users" className="pt-4 space-y-4">
          {/* Create Admin */}
          <Card>
            <Card.Header title="Promote User to Admin" />
            <Card.Body>
              <div className="flex gap-2">
                <Input
                  placeholder="User email address"
                  value={createAdminEmail}
                  onChange={(e) => setCreateAdminEmail(e.target.value)}
                  className="flex-1"
                  data-testid="create-admin-email"
                />
                <Button
                  loading={createAdminMutation.isPending}
                  disabled={!createAdminEmail}
                  onClick={() => createAdminMutation.mutate()}
                  data-testid="create-admin-btn"
                >
                  Make Admin
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* Update Role */}
          <Card>
            <Card.Header
              title="Update User Role"
              action={
                <Button size="sm" variant="outline" onClick={() => setRoleModal(true)}>
                  Update Role
                </Button>
              }
            />
            <Card.Body>
              <p className="text-xs text-slate-500">
                Assign or change a user's role (USER, PROVIDER, ADMIN).
              </p>
            </Card.Body>
          </Card>

          {/* Delete User */}
          <Card>
            <Card.Header title="Delete User" subtitle="Permanently removes the user from the platform." />
            <Card.Body>
              <div className="flex gap-2">
                <Input
                  placeholder="User email address"
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  className="flex-1"
                  data-testid="delete-user-email"
                />
                <Button
                  variant="danger"
                  disabled={!deleteEmail}
                  onClick={() => setDeleteTarget(deleteEmail)}
                  data-testid="delete-user-btn"
                >
                  Delete User
                </Button>
              </div>
            </Card.Body>
          </Card>
        </TabPanel>

        {/* Provider Services */}
        <TabPanel id="services" className="pt-4 space-y-3">
          <Card>
            <Card.Header title="Look Up Provider Services" />
            <Card.Body>
              <div className="flex gap-2">
                <Input
                  placeholder="Provider email address"
                  value={providerEmail}
                  onChange={(e) => setProviderEmail(e.target.value)}
                  className="flex-1"
                />
                <Button
                  disabled={!providerEmail}
                  loading={loadingProvSvc}
                  onClick={() => fetchProvSvc()}
                >
                  Fetch Services
                </Button>
              </div>
            </Card.Body>
          </Card>

          {providerServices.length > 0 && (
            <Table
              columns={[
                { key: 'title', header: 'Title' },
                { key: 'category', header: 'Category' },
                { key: 'price', header: 'Price', render: (v) => `₹${v}` },
                {
                  key: 'avgRating',
                  header: 'Avg Rating',
                  render: (v) => v != null ? `★ ${Number(v).toFixed(1)}` : '—',
                },
              ]}
              data={providerServices}
              rowKey={(r) => r.serviceId}
            />
          )}
        </TabPanel>
      </Tabs>

      {/* Delete Confirm */}
      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget('')}
        onConfirm={() => deleteMutation.mutate(deleteTarget)}
        title="Delete User"
        message={`Are you sure you want to permanently delete "${deleteTarget}"? This cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        loading={deleteMutation.isPending}
      />

      {/* Role Modal */}
      <Modal
        open={roleModal}
        onClose={() => setRoleModal(false)}
        title="Update User Role"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRoleModal(false)}>Cancel</Button>
            <Button
              loading={roleMutation.isPending}
              disabled={!roleEmail}
              onClick={() => roleMutation.mutate()}
            >
              Update Role
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="User Email"
            placeholder="user@example.com"
            value={roleEmail}
            onChange={(e) => setRoleEmail(e.target.value)}
          />
          <Select
            label="New Role"
            options={ROLE_OPTIONS}
            value={roleValue}
            onChange={(v) => setRoleValue(v as UserRole)}
          />
        </div>
      </Modal>
    </div>
  );
};
