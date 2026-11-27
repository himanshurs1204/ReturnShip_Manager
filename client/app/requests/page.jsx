'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import AppHeader from '../../components/AppHeader';
import RequestFilters from '../../components/RequestFilters';
import RequestTable from '../../components/RequestTable';
import RequireAuth from '../../components/RequireAuth';
import { fetchRequests } from '../../controllers/request.controller';

const initialFilters = {
  search: '',
  status: '',
  reason: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  pageSize: 10
};

function RequestsScreen() {
  const [filters, setFilters] = useState(initialFilters);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const query = useMemo(() => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '') {
        params.set(key, value);
      }
    });

    return params.toString();
  }, [filters]);

  useEffect(() => {
    const wait = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        setResult(await fetchRequests(query));
      } catch (caught) {
        setError(caught);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(wait);
  }, [query]);

  const change = useCallback((field, value) => {
    setFilters((current) => ({
      ...current,
      [field]: value,
      page: field === 'page' ? value : 1
    }));
  }, []);

  const pagination = result?.pagination;

  return (
    <>
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Return requests</h1>
            <p className="mt-1 text-sm text-slate-600">
              Search, review, and resolve customer returns.
            </p>
          </div>

          <Link
            href="/requests/new"
            className="rounded-md bg-emerald-800 px-4 py-2.5 text-center font-semibold text-white hover:bg-emerald-900"
          >
            New request
          </Link>
        </div>

        <RequestFilters
          filters={filters}
          onChange={change}
        />

        {loading && (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
            Loading requests…
          </div>
        )}

        {!loading && !error && result?.items.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
            <h2 className="font-bold">No requests found</h2>
            <p className="mt-1 text-sm text-slate-600">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {!loading && !error && result?.items.length > 0 && (
          <RequestTable requests={result.items} />
        )}

        {pagination && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-600">
              {pagination.total} request
              {pagination.total === 1 ? '' : 's'} · Page {pagination.page} of{' '}
              {Math.max(pagination.totalPages, 1)}
            </span>

            <div className="flex gap-2">
              <button
                disabled={pagination.page === 1}
                onClick={() => change('page', pagination.page - 1)}
                className="rounded border border-slate-300 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => change('page', pagination.page + 1)}
                className="rounded border border-slate-300 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default function RequestsPage() {
  return (
    <RequireAuth>
      <RequestsScreen />
    </RequireAuth>
  );
}
