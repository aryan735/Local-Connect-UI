import { apiClient } from './client';
import type { ServiceResponse, BookingResponse, UserRole } from '../types';

export const adminApi = {
  createAdmin: (userEmail: string) =>
    apiClient.post<string>(`/admin/create/${userEmail}`).then((r) => r.data),

  deleteUser: (email: string) =>
    apiClient.post<string>(`/admin/delete-user/${email}`).then((r) => r.data),

  getProviderServices: (providerEmail: string) =>
    apiClient.get<ServiceResponse[]>(`/admin/get-all-services/${providerEmail}`).then((r) => r.data),

  getAllBookings: () =>
    apiClient.get<BookingResponse[]>('/admin/get-bookings').then((r) => r.data),

  updateUserRole: (email: string, role: UserRole) =>
    apiClient.put<string>(`/admin/update-role/${email}/${role}`).then((r) => r.data),
};
