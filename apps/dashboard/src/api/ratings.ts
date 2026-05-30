import { apiClient } from './client';
import type { RatingRequest, RatingResponse, RatingListResponse } from '../types';

export const ratingsApi = {
  rateProvider: (data: RatingRequest) =>
    apiClient.post<RatingResponse>('/ratings/rate-provider', data).then((r) => r.data),

  getByService: (serviceId: string) =>
    apiClient.get<RatingListResponse>(`/ratings/ratings-by-serviceId/${serviceId}`).then((r) => r.data),

  getProviderAverage: (providerId: string) =>
    apiClient.get<string>(`/ratings/provider/${providerId}/average-rating`).then((r) => r.data),

  deleteRating: (providerId: string, ratingId: string) =>
    apiClient
      .delete<string>(`/ratings/delete-rating/providerId/${providerId}/ratingId/${ratingId}`)
      .then((r) => r.data),
};
