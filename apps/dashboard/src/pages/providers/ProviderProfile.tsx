import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader, Card, Badge, Button, Modal, Input, Alert, Spinner, StatCard } from '@core-ui/index';
import { usersApi } from '../../api/users';
import { ratingsApi } from '../../api/ratings';
import { servicesApi } from '../../api/services';
import { bookingsApi } from '../../api/bookings';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';
import { CATEGORY_LABELS, ServiceCategory } from '../../types';

export const ProviderProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isProvider, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();

  const [ratingModal, setRatingModal] = useState(false);
  const [rateForm, setRateForm] = useState({ serviceId: '', rating: '5', review: '' });
  const [rateError, setRateError] = useState('');

  const { data: provider, isLoading: loadingProvider } = useQuery({
    queryKey: ['provider', id],
    queryFn: () => usersApi.getProviderProfile(id!),
    enabled: !!id,
  });

  const { data: services = [], isLoading: loadingServices } = useQuery({
    queryKey: ['services'],
    queryFn: servicesApi.getAll,
  });

  const providerServices = services.filter((s) => s.providerId === id);

  const { data: avgRating } = useQuery({
    queryKey: ['provider-avg-rating', id],
    queryFn: () => ratingsApi.getProviderAverage(id!),
    enabled: !!id,
  });

  const rateMutation = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Not authenticated');
      return ratingsApi.rateProvider({
        serviceId: rateForm.serviceId,
        userName: user.name,
        rating: Number(rateForm.rating),
        review: rateForm.review,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', id] });
      setRatingModal(false);
      setRateForm({ serviceId: '', rating: '5', review: '' });
    },
    onError: (err) => setRateError(extractError(err)),
  });

  const bookMutation = useMutation({
    mutationFn: (serviceId: string) => {
      if (!user) throw new Error('Not authenticated');
      const service = providerServices.find((s) => s.serviceId === serviceId);
      if (!service) throw new Error('Service not found');
      return bookingsApi.book({ serviceId, userId: user.id, providerId: id! });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    },
  });

  if (loadingProvider) {
    return <div className="flex justify-center py-12"><Spinner size="lg" /></div>;
  }

  if (!provider) {
    return <Alert variant="error">Provider not found.</Alert>;
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <PageHeader
        title={provider.name}
        subtitle="Provider Profile"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Providers', href: '/providers' },
          { label: provider.name },
        ]}
      />

      {/* Profile Card */}
      <Card>
        <Card.Body>
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 bg-blue-600 flex items-center justify-center shrink-0">
              <span className="text-white text-lg font-bold">
                {provider.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-bold text-slate-900">{provider.name}</h2>
              {provider.phone && (
                <p className="text-xs text-slate-500 mt-0.5">{provider.phone}</p>
              )}
              {provider.location?.city && (
                <p className="text-xs text-slate-500">
                  📍 {provider.location.city}
                  {provider.location.state ? `, ${provider.location.state}` : ''}
                  {provider.location.area ? ` — ${provider.location.area}` : ''}
                </p>
              )}
              <div className="flex gap-1 mt-2">
                {provider.roles.map((r) => (
                  <Badge key={r} variant="info">{r.replace('ROLE_', '')}</Badge>
                ))}
              </div>
            </div>
            {!isProvider() && !isAdmin() && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setRatingModal(true)}
              >
                Rate Provider
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Avg Rating"
          value={avgRating ? `${parseFloat(avgRating).toFixed(1)} ★` : provider.avgRating ? `${provider.avgRating.toFixed(1)} ★` : 'N/A'}
          changeType="positive"
        />
        <StatCard label="Total Ratings" value={provider.totalRating ?? 0} />
        <StatCard label="Services Listed" value={loadingServices ? '—' : providerServices.length} />
      </div>

      {/* Services */}
      <Card>
        <Card.Header title="Services Offered" />
        <Card.Body>
          {loadingServices ? (
            <div className="flex justify-center py-6"><Spinner /></div>
          ) : providerServices.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No services listed yet.</p>
          ) : (
            <div className="space-y-3">
              {providerServices.map((s) => (
                <div key={s.serviceId} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{s.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{s.description}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="info">{CATEGORY_LABELS[s.category as ServiceCategory] ?? s.category}</Badge>
                      {s.avgRating != null && (
                        <span className="text-[10px] text-amber-600">★ {s.avgRating.toFixed(1)}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-slate-900">₹{s.price}</p>
                    {!isProvider() && !isAdmin() && (
                      <Button
                        size="sm"
                        className="mt-1"
                        loading={bookMutation.isPending}
                        onClick={() => bookMutation.mutate(s.serviceId)}
                      >
                        Book
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Rate Modal */}
      <Modal
        open={ratingModal}
        onClose={() => setRatingModal(false)}
        title="Rate this Provider"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRatingModal(false)}>Cancel</Button>
            <Button
              loading={rateMutation.isPending}
              disabled={!rateForm.serviceId || !rateForm.review}
              onClick={() => rateMutation.mutate()}
            >
              Submit Rating
            </Button>
          </>
        }
      >
        {rateError && (
          <Alert variant="error" className="mb-3" onClose={() => setRateError('')}>
            {rateError}
          </Alert>
        )}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Service</label>
            <select
              className="text-xs w-full border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:border-blue-500"
              value={rateForm.serviceId}
              onChange={(e) => setRateForm((f) => ({ ...f, serviceId: e.target.value }))}
            >
              <option value="">Select a service...</option>
              {providerServices.map((s) => (
                <option key={s.serviceId} value={s.serviceId}>{s.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Rating (1–5)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setRateForm((f) => ({ ...f, rating: String(n) }))}
                  className={[
                    'h-7 w-7 text-xs font-medium border transition-colors',
                    String(n) === rateForm.rating
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'border-slate-300 text-slate-600 hover:border-amber-400',
                  ].join(' ')}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Review"
            placeholder="Share your experience..."
            value={rateForm.review}
            onChange={(e) => setRateForm((f) => ({ ...f, review: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  );
};
