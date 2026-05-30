import { apiClient } from './client';
import type { ServiceRequest, ServiceResponse, ServiceCategory, ServiceContentRequest } from '../types';

export const servicesApi = {
  create: (data: ServiceRequest) =>
    apiClient.post<string>('/services/create-service', data).then((r) => r.data),

  getAll: () =>
    apiClient.get<ServiceResponse[]>('/services/get-services').then((r) => r.data),

  update: (data: ServiceResponse) =>
    apiClient.put<string>('/services/update-services', data).then((r) => r.data),

  getByCategory: (category: ServiceCategory) =>
    apiClient.get<ServiceResponse[]>(`/services/category/${category}`).then((r) => r.data),

  generateContent: (data: ServiceContentRequest) =>
    apiClient.post<string>('/services/generate', data).then((r) => r.data),
};
