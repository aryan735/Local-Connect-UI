import React from 'react';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

const variantClasses: Record<AlertVariant, { container: string; title: string; body: string }> = {
  info: {
    container: 'bg-blue-50 border-l-2 border-blue-500',
    title: 'text-blue-800',
    body: 'text-blue-700',
  },
  success: {
    container: 'bg-green-50 border-l-2 border-green-500',
    title: 'text-green-800',
    body: 'text-green-700',
  },
  warning: {
    container: 'bg-amber-50 border-l-2 border-amber-500',
    title: 'text-amber-800',
    body: 'text-amber-700',
  },
  error: {
    container: 'bg-red-50 border-l-2 border-red-500',
    title: 'text-red-800',
    body: 'text-red-700',
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onClose,
  className = '',
}) => {
  const cls = variantClasses[variant];
  return (
    <div className={['px-3 py-2.5', cls.container, className].join(' ')} role="alert">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          {title && <p className={['text-xs font-semibold mb-0.5', cls.title].join(' ')}>{title}</p>}
          <p className={['text-xs', cls.body].join(' ')}>{children}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={['text-xs shrink-0 hover:opacity-75 transition-opacity', cls.title].join(' ')}
            aria-label="Dismiss"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
