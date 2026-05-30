import React, { createContext, useContext, useState } from 'react';

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export interface TabsProps {
  defaultTab: string;
  children: React.ReactNode;
  className?: string;
}

export interface TabListProps {
  children: React.ReactNode;
  className?: string;
}

export interface TabProps {
  id: string;
  children: React.ReactNode;
}

export interface TabPanelProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ defaultTab, children, className = '' }) => {
  const [active, setActive] = useState(defaultTab);
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabList: React.FC<TabListProps> = ({ children, className = '' }) => (
  <div
    className={['flex border-b border-slate-200 overflow-x-auto', className].join(' ')}
    role="tablist"
  >
    {children}
  </div>
);

export const Tab: React.FC<TabProps> = ({ id, children }) => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tab must be inside Tabs');
  const isActive = ctx.active === id;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => ctx.setActive(id)}
      className={[
        'px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 -mb-px transition-colors',
        isActive
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300',
      ].join(' ')}
    >
      {children}
    </button>
  );
};

export const TabPanel: React.FC<TabPanelProps> = ({ id, children, className = '' }) => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('TabPanel must be inside Tabs');
  if (ctx.active !== id) return null;

  return (
    <div role="tabpanel" className={className}>
      {children}
    </div>
  );
};
