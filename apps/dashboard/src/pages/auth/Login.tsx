import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Alert } from '@core-ui/index';
import { authApi } from '../../api/auth';
import { usersApi } from '../../api/users';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuthStore();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = await authApi.login(form);
      setToken(token);
      const user = await usersApi.getMe();
      setUser(user);
      navigate('/dashboard');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-10 w-10 bg-blue-600 mb-3">
            <span className="text-white text-sm font-bold">LC</span>
          </div>
          <h1 className="text-sm font-bold text-slate-900">Sign in to LocalConnect</h1>
          <p className="text-xs text-slate-500 mt-1">Enterprise Service Management Platform</p>
        </div>

        <div className="bg-white border border-slate-200 p-6">
          {error && (
            <Alert variant="error" className="mb-4" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
              autoComplete="email"
              data-testid="email-input"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
              autoComplete="current-password"
              data-testid="password-input"
            />

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-xs text-blue-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={loading}
              data-testid="login-button"
            >
              Sign in
            </Button>
          </form>

          <p className="text-xs text-slate-500 text-center mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
