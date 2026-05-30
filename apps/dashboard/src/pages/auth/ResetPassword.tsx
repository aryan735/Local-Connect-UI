import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Alert } from '@core-ui/index';
import { passwordApi } from '../../api/auth';
import { extractError } from '../../api/client';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ otp: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await passwordApi.resetPassword({
        otp: form.otp,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      navigate('/login');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-10 w-10 bg-blue-600 mb-3">
            <span className="text-white text-sm font-bold">LC</span>
          </div>
          <h1 className="text-sm font-bold text-slate-900">Set a new password</h1>
          <p className="text-xs text-slate-500 mt-1">Enter the OTP from your email</p>
        </div>

        <div className="bg-white border border-slate-200 p-6">
          {error && (
            <Alert variant="error" className="mb-4" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="OTP"
              placeholder="Enter 6-digit OTP"
              value={form.otp}
              onChange={(e) => setForm((f) => ({ ...f, otp: e.target.value }))}
              required
              maxLength={6}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="Min 8 characters"
              value={form.newPassword}
              onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
              required
              minLength={6}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Repeat new password"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              required
              minLength={6}
            />
            <Button type="submit" fullWidth loading={loading}>
              Reset password
            </Button>
          </form>

          <p className="text-xs text-slate-500 text-center mt-4">
            <Link to="/login" className="text-blue-600 hover:underline">
              ← Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
