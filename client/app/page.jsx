import Link from 'next/link';
import ThemeToggle from '../components/ThemeToggle';

const features = [
  {
    number: '01',
    title: 'Track every request',
    description:
      'Find returns quickly with search, filters, sorting, and clear status updates.'
  },
  {
    number: '02',
    title: 'Keep decisions consistent',
    description:
      'Move requests through a defined review lifecycle and record resolution details.'
  },
  {
    number: '03',
    title: 'Keep the conversation together',
    description:
      'Review request history and add chronological notes in one place.'
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight text-emerald-800">
          ReturnDesk
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Agent sign in
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.2em] text-emerald-700">
            Returns, made manageable
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            A clearer way to handle customer returns.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            ReturnDesk gives support teams one place to review return requests,
            follow each decision, and keep customer history close at hand.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
            >
              Sign in to ReturnDesk
            </Link>
            <span className="text-sm text-slate-600">
              A focused workspace for support agents
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Built for the full return journey
          </p>
          <div className="mt-6 divide-y divide-slate-200">
            {features.map((feature) => (
              <article key={feature.number} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                <span className="pt-1 text-sm font-bold text-emerald-700">
                  {feature.number}
                </span>
                <div>
                  <h2 className="font-bold">{feature.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl border-t border-emerald-950/10 py-5 text-sm text-slate-600">
        ReturnDesk · Returns management for support teams
      </footer>
    </main>
  );
}
