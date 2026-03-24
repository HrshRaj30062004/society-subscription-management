import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-3">
            Society Subscription System
          </h1>
          <p className="text-lg text-white/80 font-medium">
            Choose your login role to get started
          </p>
        </header>

        {/* Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Admin Card */}
          <Link
            href="/admin/login"
            className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-t-4 border-indigo-600 hover:border-indigo-700"
          >
            {/* Badge */}
            <div className="mb-4">
              <span className="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                Admin
              </span>
            </div>

            {/* Title & Description */}
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Admin Dashboard
            </h2>
            <p className="text-slate-600 font-medium mb-6 leading-relaxed">
              Manage flats, residents, subscriptions, payments, and view comprehensive reports.
            </p>

            {/* Features List */}
            <ul className="space-y-2 mb-6 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="text-indigo-600 font-bold">✓</span>
                Full system access
              </li>
              <li className="flex items-center gap-2">
                <span className="text-indigo-600 font-bold">✓</span>
                Payment management
              </li>
              <li className="flex items-center gap-2">
                <span className="text-indigo-600 font-bold">✓</span>
                Detailed analytics
              </li>
            </ul>

            {/* CTA */}
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-3 transition-all">
              Sign in as Admin
              <span className="text-xl">→</span>
            </div>
          </Link>

          {/* Resident Card */}
          <Link
            href="/login"
            className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-t-4 border-cyan-600 hover:border-cyan-700"
          >
            {/* Badge */}
            <div className="mb-4">
              <span className="inline-block bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                Resident
              </span>
            </div>

            {/* Title & Description */}
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Resident Portal
            </h2>
            <p className="text-slate-600 font-medium mb-6 leading-relaxed">
              View your dues, subscriptions, receipts, notifications, and pay your bills online.
            </p>

            {/* Features List */}
            <ul className="space-y-2 mb-6 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="text-cyan-600 font-bold">✓</span>
                View your subscriptions
              </li>
              <li className="flex items-center gap-2">
                <span className="text-cyan-600 font-bold">✓</span>
                Online payments
              </li>
              <li className="flex items-center gap-2">
                <span className="text-cyan-600 font-bold">✓</span>
                Receipt downloads
              </li>
            </ul>

            {/* CTA */}
            <div className="inline-flex items-center gap-2 text-cyan-600 font-bold group-hover:gap-3 transition-all">
              Sign in as Resident
              <span className="text-xl">→</span>
            </div>
          </Link>
        </section>

        {/* Footer Note */}
        <footer className="text-center mt-12 text-white/70 text-sm">
          <p>Secure login required • Your data is protected</p>
        </footer>
      </div>
    </main>
  );
}
