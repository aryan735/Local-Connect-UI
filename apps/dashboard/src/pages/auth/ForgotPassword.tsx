import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Alert } from '@core-ui/index';
import { passwordApi } from '../../api/auth';
import { extractError } from '../../api/client';

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    setError('');
    setLoading(true);
    try {
      await passwordApi.initiateReset();
      setSent(true);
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
          <h1 className="text-sm font-bold text-slate-900">Reset your password</h1>
          <p className="text-xs text-slate-500 mt-1">We'll send an OTP to your registered email</p>
        </div>

        <div className="bg-white border border-slate-200 p-6">
          {error && (
            <Alert variant="error" className="mb-4" onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          {sent && (
            <Alert variant="success" className="mb-4">
              OTP sent! Check your email inbox.
            </Alert>
          )}

          <p className="text-xs text-slate-600 mb-4">
            Click the button below to receive a one-time password (OTP) on your registered email
            address. You must be logged in for this to work.
          </p>

          <Button fullWidth loading={loading} onClick={handleSend} disabled={sent}>
            Send OTP to email
          </Button>

          {sent && (
            <Button
              fullWidth
              variant="outline"
              className="mt-2"
              onClick={() => navigate('/reset-password')}
            >
              Enter OTP & reset password
            </Button>
          )}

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
