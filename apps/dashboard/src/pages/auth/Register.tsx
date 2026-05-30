import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Alert, Select } from '@core-ui/index';
import { authApi } from '../../api/auth';
import { usersApi } from '../../api/users';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuthStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'USER',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        roles: [form.role],
      });
      const token = await authApi.login({ email: form.email, password: form.password });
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
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-10 w-10 bg-blue-600 mb-3">
            <span className="text-white text-sm font-bold">LC</span>
          </div>
          <h1 className="text-sm font-bold text-slate-900">Create your account</h1>
          <p className="text-xs text-slate-500 mt-1">Join LocalConnect today</p>
        </div>

        <div className="bg-white border border-slate-200 p-6">
          {error && (
            <Alert variant="error" className="mb-4" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              data-testid="name-input"
            />
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
              data-testid="reg-email-input"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Min 8 characters"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
              minLength={6}
              data-testid="reg-password-input"
            />
            <Input
              label="Phone (optional)"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <Select
              label="Account type"
              value={form.role}
              options={[
                { value: 'USER', label: 'Customer — I want to hire services' },
                { value: 'PROVIDER', label: 'Provider — I offer services' },
              ]}
              onChange={(v) => setForm((f) => ({ ...f, role: v }))}
              data-testid="role-select"
            />

            <Button
              type="submit"
              fullWidth
              loading={loading}
              data-testid="register-button"
            >
              Create account
            </Button>
          </form>

          <p className="text-xs text-slate-500 text-center mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
