import React from 'react';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  change,
  changeType = 'neutral',
  className = '',
}) => {
  const changeColor =
    changeType === 'positive'
      ? 'text-green-600'
      : changeType === 'negative'
      ? 'text-red-600'
      : 'text-slate-500';

  return (
    <div className={['bg-white border border-slate-200 p-4', className].join(' ')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 font-medium">{label}</p>
          <p className="text-lg font-bold text-slate-900 mt-0.5 leading-none">{value}</p>
          {change && (
            <p className={['text-xs mt-1', changeColor].join(' ')}>{change}</p>
          )}
        </div>
        {icon && (
          <div className="h-8 w-8 flex items-center justify-center bg-blue-50 text-blue-600 shrink-0">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
