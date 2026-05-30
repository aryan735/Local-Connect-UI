// ── Location ────────────────────────────────────────────────────────────────
export interface Location {
  latitude?: number;
  longitude?: number;
  city?: string;
  state?: string;
  area?: string;
  pincode?: string;
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  roles?: string[];
  location?: Location;
}

export interface ResetPasswordRequest {
  newPassword: string;
  confirmPassword: string;
  otp: string;
}

// ── User ─────────────────────────────────────────────────────────────────────
export interface UserResponse {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avgRating?: number;
  totalRating?: number;
  roles: string[];
  location?: Location;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  location?: Location;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ── Service ───────────────────────────────────────────────────────────────────
export type ServiceCategory =
  | 'PLUMBER'
  | 'ELECTRICIAN'
  | 'TUTOR'
  | 'MECHANIC'
  | 'CARPENTER'
  | 'BABYSITTER'
  | 'COOK'
  | 'CLEANER'
  | 'PET_CARE'
  | 'BEAUTICIAN';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'PLUMBER', 'ELECTRICIAN', 'TUTOR', 'MECHANIC', 'CARPENTER',
  'BABYSITTER', 'COOK', 'CLEANER', 'PET_CARE', 'BEAUTICIAN',
];

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  PLUMBER: 'Plumber',
  ELECTRICIAN: 'Electrician',
  TUTOR: 'Tutor',
  MECHANIC: 'Mechanic',
  CARPENTER: 'Carpenter',
  BABYSITTER: 'Babysitter',
  COOK: 'Cook',
  CLEANER: 'Cleaner',
  PET_CARE: 'Pet Care',
  BEAUTICIAN: 'Beautician',
};

export interface ServiceRequest {
  title: string;
  description: string;
  category: ServiceCategory;
  providerId: string;
  providerName: string;
  providerEmail: string;
  price: number;
  location?: Location;
}

export interface ServiceResponse {
  serviceId: string;
  title: string;
  description: string;
  category: ServiceCategory;
  price: number;
  providerId: string;
  providerName: string;
  avgRating?: number;
  totalRatings?: number;
  location?: Location;
}

export interface ServiceContentRequest {
  title: string;
  keywords: string;
}

// ── Booking ───────────────────────────────────────────────────────────────────
export type BookingStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export type PaymentStatus = 'PAID' | 'UNPAID';

export interface BookingRequest {
  serviceId: string;
  userId: string;
  providerId: string;
}

export interface BookingResponse {
  bookingId: string;
  serviceId: string;
  userId: string;
  providerId: string;
  status: BookingStatus;
  bookingTime?: string;
  paymentStatus?: PaymentStatus;
}

export interface BookingRespondRequest {
  bookingId: string;
  serviceId: string;
  userId: string;
  providerId: string;
  status: BookingStatus;
}

export interface PaymentRequest {
  bookingId: string;
  providerId: string;
}

export interface PaymentResponse {
  bookingId: string;
  providerId: string;
  serviceId: string;
  userId: string;
  paymentStatus: PaymentStatus;
  paymentTime: string;
  status: BookingStatus;
}

// ── Rating ────────────────────────────────────────────────────────────────────
export interface RatingRequest {
  serviceId: string;
  userName: string;
  rating: number;
  review: string;
}

export interface RatingResponse {
  ratingId: string;
  userId: string;
  userName: string;
  serviceId: string;
  rating: number;
  review: string;
  createdAt: string;
}

export interface RatingListResponse {
  ratings: RatingResponse[];
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export type UserRole = 'USER' | 'PROVIDER' | 'ADMIN';
