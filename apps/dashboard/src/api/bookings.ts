import { apiClient } from './client';
import type {
  BookingRequest,
  BookingResponse,
  BookingRespondRequest,
  PaymentRequest,
  PaymentResponse,
} from '../types';

export const bookingsApi = {
  book: (data: BookingRequest) =>
    apiClient.post<string>('/booking/book-service', data).then((r) => r.data),

  respond: (data: BookingRespondRequest) =>
    apiClient.post<string>('/booking/respond', data).then((r) => r.data),

  getStatus: (bookingId: string) =>
    apiClient.get<BookingResponse>(`/booking/booking-status/${bookingId}`).then((r) => r.data),

  getMyBookings: () =>
    apiClient.get<BookingResponse[]>('/booking/my-bookings').then((r) => r.data),

  pay: (data: PaymentRequest) =>
    apiClient.post<PaymentResponse>('/booking/payment', data).then((r) => r.data),

  cancel: (bookingId: string) =>
    apiClient.post<string>(`/booking/cancel-booking/${bookingId}`).then((r) => r.data),

  getProviderBookings: () =>
    apiClient.get<BookingResponse[]>('/booking/provider/bookings').then((r) => r.data),
};
