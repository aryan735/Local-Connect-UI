import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { PageHeader, Card, Input, Select, Button, Alert } from '@core-ui/index';
import { servicesApi } from '../../api/services';
import { useAuthStore } from '../../store/auth';
import { extractError } from '../../api/client';
import { SERVICE_CATEGORIES, CATEGORY_LABELS, ServiceCategory } from '../../types';

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((c) => ({
  value: c,
  label: CATEGORY_LABELS[c],
}));

export const CreateService: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '' as ServiceCategory | '',
    price: '',
    city: '',
    state: '',
    area: '',
    pincode: '',
  });
  const [aiKeywords, setAiKeywords] = useState('');
  const [error, setError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const createMutation = useMutation({
    mutationFn: () => {
      if (!user || !form.category) throw new Error('Missing data');
      return servicesApi.create({
        title: form.title,
        description: form.description,
        category: form.category,
        providerId: user.id,
        providerName: user.name,
        providerEmail: user.email ?? '',
        price: Number(form.price),
        location:
          form.city
            ? {
                city: form.city,
                state: form.state,
                area: form.area,
                pincode: form.pincode,
              }
            : undefined,
      });
    },
    onSuccess: () => navigate('/services'),
    onError: (err) => setError(extractError(err)),
  });

  const generateContent = async () => {
    if (!form.title || !aiKeywords) return;
    setAiLoading(true);
    try {
      const result = await servicesApi.generateContent({
        title: form.title,
        keywords: aiKeywords,
      });
      setForm((f) => ({ ...f, description: result }));
    } catch (err) {
      setError(extractError(err));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader
        title="Create Service"
        subtitle="List a new service for customers to discover"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Services', href: '/services' },
          { label: 'Create' },
        ]}
      />

      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card>
        <Card.Header title="Service Details" />
        <Card.Body className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Input
                label="Service Title"
                placeholder="e.g. Expert Home Plumbing"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <Select
              label="Category"
              options={CATEGORY_OPTIONS}
              value={form.category}
              onChange={(v) => setForm((f) => ({ ...f, category: v as ServiceCategory }))}
              placeholder="Select a category"
            />
            <Input
              label="Price (₹)"
              type="number"
              placeholder="e.g. 500"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
              min={0}
            />
          </div>

          {/* AI Description Generator */}
          <div className="border border-dashed border-blue-300 bg-blue-50 p-3 space-y-2">
            <p className="text-xs font-medium text-blue-800">
              ✨ AI Description Generator (powered by Gemini)
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Keywords: e.g. experienced, affordable, 24/7"
                value={aiKeywords}
                onChange={(e) => setAiKeywords(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={generateContent}
                loading={aiLoading}
                disabled={!form.title || !aiKeywords}
              >
                Generate
              </Button>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Description</label>
            <textarea
              className="text-xs w-full border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
              rows={4}
              placeholder="Describe your service in detail..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header title="Location (optional)" />
        <Card.Body className="grid grid-cols-2 gap-3">
          <Input
            label="City"
            placeholder="Mumbai"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
          />
          <Input
            label="State"
            placeholder="Maharashtra"
            value={form.state}
            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
          />
          <Input
            label="Area"
            placeholder="Andheri West"
            value={form.area}
            onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
          />
          <Input
            label="Pincode"
            placeholder="400053"
            value={form.pincode}
            onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
          />
        </Card.Body>
      </Card>

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => navigate('/services')}
          disabled={createMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          loading={createMutation.isPending}
          onClick={() => createMutation.mutate()}
          disabled={!form.title || !form.category || !form.price || !form.description}
        >
          Publish Service
        </Button>
      </div>
    </div>
  );
};
