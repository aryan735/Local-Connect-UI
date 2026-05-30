import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader, Card, Badge, Input, Spinner } from '@core-ui/index';
import { usersApi } from '../../api/users';

export const ProvidersList: React.FC = () => {
  const [search, setSearch] = useState('');

  const { data: providers = [], isLoading } = useQuery({
    queryKey: ['providers'],
    queryFn: usersApi.getAllProviders,
  });

  const filtered = providers.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.location?.city ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Service Providers"
        subtitle="Discover skilled professionals on LocalConnect"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Providers' }]}
      />

      <div className="w-52">
        <Input
          placeholder="Search by name or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white border border-slate-200">
          <p className="text-xs text-slate-400">No providers found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((p) => (
            <Card key={p.id}>
              <Card.Body>
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-9 w-9 bg-blue-600 flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-bold">
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                    {p.location?.city && (
                      <p className="text-[10px] text-slate-400">
                        {p.location.city}
                        {p.location.state ? `, ${p.location.state}` : ''}
                      </p>
                    )}
                  </div>
                  {p.avgRating != null && (
                    <span className="ml-auto text-xs text-amber-600 font-medium shrink-0">
                      ★ {p.avgRating.toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {p.roles.map((r) => (
                    <Badge key={r} variant="info">
                      {r.replace('ROLE_', '')}
                    </Badge>
                  ))}
                  {p.phone && (
                    <Badge variant="default">{p.phone}</Badge>
                  )}
                </div>

                <Link
                  to={`/providers/${p.id}`}
                  className="block text-center text-xs border border-slate-300 text-slate-700 px-3 py-1.5 hover:bg-slate-50 transition-colors"
                  data-testid={`view-provider-${p.id}`}
                >
                  View Profile
                </Link>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
