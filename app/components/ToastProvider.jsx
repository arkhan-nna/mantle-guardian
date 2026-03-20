'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext({ addToast: () => {} });
export function useToast() { return useContext(ToastContext); }

const COLORS = {
  success: 'border-safe/40 bg-safe/10 text-safe',
  error: 'border-danger/40 bg-danger/10 text-danger',
  info: 'border-brand/40 bg-brand/10 text-brand',
  warning: 'border-warn/40 bg-warn/10 text-warn',
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-20 right-6 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`px-4 py-2.5 rounded-xl border text-sm font-medium fade-up ${COLORS[t.type] || COLORS.info}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
