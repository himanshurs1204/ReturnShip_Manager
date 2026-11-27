'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearSession, getAgent } from '../lib/auth';
import ThemeToggle from './ThemeToggle';

export default function AppHeader() {
  const router = useRouter();
  const agent = getAgent();
  function logout() { clearSession(); router.replace('/login'); }
  return <header className="border-b border-emerald-950/10 bg-white">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <Link href="/requests" className="text-xl font-bold tracking-tight text-emerald-800">ReturnDesk</Link>
      <div className="flex items-center gap-3 text-sm">
        <span className="hidden text-slate-600 sm:inline">{agent?.name}</span>
        <ThemeToggle />
        <button onClick={logout} className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50">Log out</button>
      </div>
    </div>
  </header>;
}
