'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import ThemeToggle from '../../components/ThemeToggle';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('agent@return-desk.local');
  const [password, setPassword] = useState('FridoSDE@321');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setLoading(true);
    try { const session = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); saveSession(session.token, session.agent); router.replace('/requests'); }
    catch {} finally { setLoading(false); }
  }
  return (
  <main className="relative grid min-h-screen place-items-center p-4">
    <div className="absolute right-4 top-4">
      <ThemeToggle />
    </div>

    <form
      onSubmit={submit}
      className="w-full max-w-md space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
          ReturnDesk
        </p>

        <h1 className="mt-2 text-3xl font-bold">Agent sign in</h1>

        <p className="mt-2 text-sm text-slate-600">
          Use the seeded support-agent account to manage returns.
        </p>
      </div>

      <div>
        <label htmlFor="email">Email</label>

        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>

        <div className="relative">
          <input
            id="password"
            className="pr-12"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
            className="password-toggle absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-emerald-800 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
              <circle cx="12" cy="12" r="2.5" />

              {showPassword && (
                <path className="eye-slash" d="m4 4 16 16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <button
        disabled={loading}
        className="w-full rounded-md bg-emerald-800 px-4 py-2.5 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  </main>
);
}
