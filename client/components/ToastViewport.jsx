'use client';

import { useEffect, useState } from 'react';

export function showErrorToast(error) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('returndesk:toast', {
    detail: {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      title: error.code?.replaceAll('_', ' ') ?? 'Request failed',
      message: error.message ?? 'Something went wrong.'
    }
  }));
}

export default function ToastViewport() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function addToast(event) {
      const toast = event.detail;
      setToasts((current) => [...current, toast]);
      window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== toast.id)), 5000);
    }
    window.addEventListener('returndesk:toast', addToast);
    return () => window.removeEventListener('returndesk:toast', addToast);
  }, []);

  if (!toasts.length) return null;
  return <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
    {toasts.map((toast) => <div key={toast.id} role="alert" className="toast-enter pointer-events-auto rounded-xl border border-red-200 bg-white p-4 shadow-lg">
      <div className="flex items-start gap-3"><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-100 text-sm font-bold text-red-700">!</span><div className="min-w-0 flex-1"><p className="text-sm font-bold text-red-800">{toast.title}</p><p className="mt-1 text-sm text-slate-600">{toast.message}</p></div><button type="button" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label="Dismiss notification" className="rounded px-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">×</button></div>
    </div>)}
  </div>;
}
