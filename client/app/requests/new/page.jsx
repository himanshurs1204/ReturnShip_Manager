'use client';

import { useRouter } from 'next/navigation';
import RequireAuth from '../../../components/RequireAuth';
import AppHeader from '../../../components/AppHeader';
import RequestForm from '../../../components/RequestForm';
import { createRequest } from '../../../controllers/request.controller';

function NewRequestScreen() {
  const router = useRouter();
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">New return request</h1>
          <p className="mt-1 text-sm text-slate-600">
            A request reference will be generated automatically.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          <RequestForm
            submitLabel="Create request"
            onSubmit={async (values) => {
              const request = await createRequest(values);
              router.replace(`/requests/${request.id}`);
            }}
          />
        </div>
      </main>
    </>
  );
}
export default function NewRequestPage() {
  return (
    <RequireAuth>
      <NewRequestScreen />
    </RequireAuth>
  );
}
