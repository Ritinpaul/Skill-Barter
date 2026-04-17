import { Link } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'

const highlights = [
  {
    title: 'Skill-first Discovery',
    description: 'Search by exact skills and instantly find peers who can teach what you need.',
  },
  {
    title: 'Mutual Match Intelligence',
    description: 'See two-way fit signals so every exchange has practical value for both sides.',
  },
  {
    title: 'One-click Exchange Proposals',
    description: 'Open a profile, submit a request form, and move into a structured barter flow.',
  },
]

const HomePage = () => {
  const { user } = useAuth()

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[-8rem] top-[-6rem] h-72 w-72 rounded-full bg-cyan-300/40 blur-3xl" />
        <div className="absolute right-[-8rem] top-20 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-fuchsia-200/25 blur-3xl" />
      </div>

      <section className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-6 pb-16 pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-20">
        <div>
          <p className="inline-flex items-center rounded-full border border-slate-300 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-700 backdrop-blur">
            Campus Skill Exchange
          </p>

          <h1 className="mt-5 max-w-3xl font-display text-5xl font-bold leading-tight text-slate-900 sm:text-6xl">
            A bold way for students to trade knowledge, not just messages.
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-slate-700">
            Skill Barter helps you discover talent across your college network, propose meaningful exchanges,
            and build trust through feedback-driven collaboration.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-700"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/users"
                  className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-800 backdrop-blur transition hover:-translate-y-0.5 hover:border-slate-500"
                >
                  Discover Users
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-700"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-800 backdrop-blur transition hover:-translate-y-0.5 hover:border-slate-500"
                >
                  I already have an account
                </Link>
              </>
            )}
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-xl shadow-slate-300/30 backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">Platform Pulse</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-cyan-200 bg-cyan-50/80 p-4">
              <p className="text-sm text-cyan-800">Fast profile-to-request journey with focused forms.</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
              <p className="text-sm text-amber-800">Search by skill to find exactly who can help you level up.</p>
            </div>
            <div className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50/80 p-4">
              <p className="text-sm text-fuchsia-800">Built for collaboration, credibility, and momentum.</p>
            </div>
          </div>
        </aside>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur">
              <h2 className="font-display text-xl font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default HomePage
