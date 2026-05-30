import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader, Card, Input, Button, Alert, Badge, Tabs, TabList, Tab, TabPanel } from '@core-ui/index';
import { usersApi } from '../../api/users';
import { passwordApi } from '../../api/auth';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';

export const Profile: React.FC = () => {
  const { user, setUser, isProvider } = useAuthStore();
  const queryClient = useQueryClient();

  const [profileForm, setProfileForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    city: user?.location?.city ?? '',
    state: user?.location?.state ?? '',
    area: user?.location?.area ?? '',
    pincode: user?.location?.pincode ?? '',
  });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');

  const updateMutation = useMutation({
    mutationFn: () =>
      usersApi.update({
        name: profileForm.name,
        phone: profileForm.phone || undefined,
        location: profileForm.city
          ? {
              city: profileForm.city,
              state: profileForm.state,
              area: profileForm.area,
              pincode: profileForm.pincode,
            }
          : undefined,
      }),
    onSuccess: async () => {
      const fresh = await usersApi.getMe();
      setUser(fresh);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setProfileMsg('Profile updated successfully.');
    },
    onError: (err) => setProfileError(extractError(err)),
  });

  const pwdMutation = useMutation({
    mutationFn: () => {
      if (pwdForm.newPassword !== pwdForm.confirm) {
        throw new Error('New passwords do not match.');
      }
      return passwordApi.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
    },
    onSuccess: () => {
      setPwdMsg('Password changed. You may need to log in again.');
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' });
    },
    onError: (err) => setPwdError(extractError(err)),
  });

  const promoteMutation = useMutation({
    mutationFn: usersApi.promoteToProvider,
    onSuccess: async () => {
      const fresh = await usersApi.getMe();
      setUser(fresh);
      setProfileMsg('Congratulations! You are now a Provider.');
    },
    onError: (err) => setProfileError(extractError(err)),
  });

  if (!user) return null;

  return (
    <div className="max-w-xl space-y-4">
      <PageHeader
        title="My Profile"
        subtitle="Manage your account details and preferences"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Profile' }]}
      />

      {/* User summary */}
      <Card>
        <Card.Body>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-blue-600 flex items-center justify-center shrink-0">
              <span className="text-white text-base font-bold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-900">{user.name}</p>
              <div className="flex gap-1 mt-1 flex-wrap">
                {user.roles.map((r) => (
                  <Badge key={r} variant="info">{r.replace('ROLE_', '')}</Badge>
                ))}
              </div>
              {user.avgRating != null && (
                <p className="text-[10px] text-amber-600 mt-0.5">★ {user.avgRating.toFixed(1)} avg rating</p>
              )}
            </div>
            {!isProvider() && (
              <Button
                size="sm"
                variant="secondary"
                className="ml-auto"
                loading={promoteMutation.isPending}
                onClick={() => promoteMutation.mutate()}
              >
                Become a Provider
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>

      <Tabs defaultTab="details">
        <TabList>
          <Tab id="details">Personal Details</Tab>
          <Tab id="password">Change Password</Tab>
        </TabList>

        <TabPanel id="details" className="pt-4">
          {profileMsg && (
            <Alert variant="success" className="mb-4" onClose={() => setProfileMsg('')}>
              {profileMsg}
            </Alert>
          )}
          {profileError && (
            <Alert variant="error" className="mb-4" onClose={() => setProfileError('')}>
              {profileError}
            </Alert>
          )}
          <Card>
            <Card.Header title="Update Details" />
            <Card.Body className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Input
                    label="Full Name"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    label="Phone"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <Input
                  label="City"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((f) => ({ ...f, city: e.target.value }))}
                />
                <Input
                  label="State"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm((f) => ({ ...f, state: e.target.value }))}
                />
                <Input
                  label="Area"
                  value={profileForm.area}
                  onChange={(e) => setProfileForm((f) => ({ ...f, area: e.target.value }))}
                />
                <Input
                  label="Pincode"
                  value={profileForm.pincode}
                  onChange={(e) => setProfileForm((f) => ({ ...f, pincode: e.target.value }))}
                />
              </div>
            </Card.Body>
            <Card.Footer>
              <Button
                loading={updateMutation.isPending}
                onClick={() => { setProfileMsg(''); setProfileError(''); updateMutation.mutate(); }}
              >
                Save Changes
              </Button>
            </Card.Footer>
          </Card>
        </TabPanel>

        <TabPanel id="password" className="pt-4">
          {pwdMsg && (
            <Alert variant="success" className="mb-4" onClose={() => setPwdMsg('')}>
              {pwdMsg}
            </Alert>
          )}
          {pwdError && (
            <Alert variant="error" className="mb-4" onClose={() => setPwdError('')}>
              {pwdError}
            </Alert>
          )}
          <Card>
            <Card.Header title="Change Password" />
            <Card.Body className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm((f) => ({ ...f, currentPassword: e.target.value }))}
              />
              <Input
                label="New Password"
                type="password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm((f) => ({ ...f, newPassword: e.target.value }))}
                minLength={6}
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={pwdForm.confirm}
                onChange={(e) => setPwdForm((f) => ({ ...f, confirm: e.target.value }))}
                minLength={6}
              />
            </Card.Body>
            <Card.Footer>
              <Button
                loading={pwdMutation.isPending}
                disabled={!pwdForm.currentPassword || !pwdForm.newPassword || !pwdForm.confirm}
                onClick={() => { setPwdMsg(''); setPwdError(''); pwdMutation.mutate(); }}
              >
                Update Password
              </Button>
            </Card.Footer>
          </Card>
        </TabPanel>
      </Tabs>
    </div>
  );
};
