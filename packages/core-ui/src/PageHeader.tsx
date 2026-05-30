import React from 'react';

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  action?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  action,
  className = '',
}) => (
  <div className={['flex items-start justify-between gap-4 mb-4', className].join(' ')}>
    <div>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 mb-1" aria-label="breadcrumb">
          {breadcrumbs.map((bc, i) => (
            <React.Fragment key={bc.label}>
              {i > 0 && <span className="text-slate-400 text-xs">/</span>}
              {bc.href ? (
                <a href={bc.href} className="text-xs text-blue-600 hover:underline">
                  {bc.label}
                </a>
              ) : (
                <span className="text-xs text-slate-500">{bc.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <h1 className="text-sm font-bold text-slate-900">{title}</h1>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
