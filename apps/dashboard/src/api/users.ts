import { apiClient } from './client';
import type { UserResponse, UpdateUserRequest } from '../types';

export const usersApi = {
  getMe: () =>
    apiClient.get<UserResponse>('/users').then((r) => r.data),

  update: (data: UpdateUserRequest) =>
    apiClient.put<string>('/users', data).then((r) => r.data),

  promoteToProvider: () =>
    apiClient.put<string>('/users/promote-me-to-provider').then((r) => r.data),

  getAllProviders: () =>
    apiClient.get<UserResponse[]>('/users/providers').then((r) => r.data),

  getProviderProfile: (providerId: string) =>
    apiClient.get<UserResponse>(`/users/provider-profile/providerId/${providerId}`).then((r) => r.data),
};
