import { apiClient } from './client';
import type { LoginRequest, RegisterRequest, ResetPasswordRequest } from '../types';

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<string>('/register/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    apiClient.post<string>('/register/signup', data).then((r) => r.data),

  googleCallback: (code: string) =>
    apiClient.get<{ token: string }>(`/auth/google/callback?code=${code}`).then((r) => r.data),
};

export const passwordApi = {
  initiateReset: () =>
    apiClient.post<string>('/users/forgot-password-initiate').then((r) => r.data),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.put<string>('/users/reset-password', data).then((r) => r.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.put<string>('/users/change-password', data).then((r) => r.data),
};
