import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader, Card, Badge, Button, Select, Input, Modal, Spinner, Alert } from '@core-ui/index';
import { servicesApi } from '../../api/services';
import { bookingsApi } from '../../api/bookings';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';
import { SERVICE_CATEGORIES, CATEGORY_LABELS, ServiceCategory, ServiceResponse } from '../../types';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All categories' },
  ...SERVICE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
];

export const ServicesList: React.FC = () => {
  const { user, isProvider, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = (searchParams.get('category') as ServiceCategory | null) ?? '';

  const [search, setSearch] = useState('');
  const [bookTarget, setBookTarget] = useState<ServiceResponse | null>(null);
  const [bookError, setBookError] = useState('');

  const { data: allServices = [], isLoading } = useQuery({
    queryKey: ['services', activeCategory],
    queryFn: () =>
      activeCategory ? servicesApi.getByCategory(activeCategory) : servicesApi.getAll(),
  });

  const bookMutation = useMutation({
    mutationFn: () => {
      if (!bookTarget || !user) throw new Error('Missing data');
      return bookingsApi.book({
        serviceId: bookTarget.serviceId,
        userId: user.id,
        providerId: bookTarget.providerId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      setBookTarget(null);
    },
    onError: (err) => setBookError(extractError(err)),
  });

  const filtered = allServices.filter(
    (s) =>
      !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.providerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Services"
        subtitle="Browse all available services on LocalConnect"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Services' }]}
        action={
          (isProvider() || isAdmin()) && (
            <Link to="/services/create">
              <Button size="sm">+ New Service</Button>
            </Link>
          )
        }
      />

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="w-52">
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-44">
          <Select
            options={CATEGORY_OPTIONS}
            value={activeCategory}
            onChange={(v) => {
              if (v) setSearchParams({ category: v });
              else setSearchParams({});
            }}
            placeholder="All categories"
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white border border-slate-200">
          <p className="text-xs text-slate-400">No services found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((service) => (
            <Card key={service.serviceId}>
              <Card.Body>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-xs font-semibold text-slate-900 leading-snug">
                    {service.title}
                  </h3>
                  <Badge variant="info">{CATEGORY_LABELS[service.category] ?? service.category}</Badge>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{service.description}</p>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">₹{service.price}</p>
                    <p className="text-[10px] text-slate-400">by {service.providerName}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {service.avgRating != null && (
                      <span className="text-[10px] text-amber-600">★ {service.avgRating.toFixed(1)}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/providers/${service.providerId}`}
                    className="flex-1 text-center text-xs border border-slate-300 text-slate-700 px-2 py-1.5 hover:bg-slate-50 transition-colors"
                  >
                    View Provider
                  </Link>
                  {!isProvider() && !isAdmin() && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setBookError('');
                        setBookTarget(service);
                      }}
                      data-testid={`book-btn-${service.serviceId}`}
                    >
                      Book Now
                    </Button>
                  )}
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {/* Book Confirmation Modal */}
      <Modal
        open={!!bookTarget}
        onClose={() => setBookTarget(null)}
        title="Confirm Booking"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setBookTarget(null)}>
              Cancel
            </Button>
            <Button loading={bookMutation.isPending} onClick={() => bookMutation.mutate()}>
              Confirm Booking
            </Button>
          </>
        }
      >
        {bookError && (
          <Alert variant="error" className="mb-3" onClose={() => setBookError('')}>
            {bookError}
          </Alert>
        )}
        {bookTarget && (
          <div className="space-y-2">
            <p className="text-xs text-slate-700">
              You're about to book <strong>{bookTarget.title}</strong> from{' '}
              <strong>{bookTarget.providerName}</strong>.
            </p>
            <p className="text-xs text-slate-500">
              Price: <strong className="text-slate-900">₹{bookTarget.price}</strong>
            </p>
            <p className="text-xs text-slate-500">
              The provider will be notified by email and will accept or reject your request.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
