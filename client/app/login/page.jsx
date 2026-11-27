'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import ApiError from '../../components/ApiError';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('agent@return-desk.local');
  const [password, setPassword] = useState('ChangeMe123!');
  const [error, setError] = useState(null); const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(null); setLoading(true);
    try { const session = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); saveSession(session.token, session.agent); router.replace('/requests'); }
    catch (caught) { setError(caught); } finally { setLoading(false); }
  }
  return <main className="grid min-h-screen place-items-center p-4">
    <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div><p className="text-sm font-bold uppercase tracking-widest text-emerald-700">ReturnDesk</p><h1 className="mt-2 text-3xl font-bold">Agent sign in</h1><p className="mt-2 text-sm text-slate-600">Use the seeded support-agent account to manage returns.</p></div>
      <ApiError error={error} />
      <div><label htmlFor="email">Email</label><input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      <div><label htmlFor="password">Password</label><input id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      <button disabled={loading} className="w-full rounded-md bg-emerald-800 px-4 py-2.5 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </main>;
}
