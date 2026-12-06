import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 text-center sm:py-32">

          {/* Icon */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl shadow-blue-500/20">
            <span className="text-4xl">🔐</span>
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
            About PassVault
          </p>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Your passwords.
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              {" "}Your privacy.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            PassVault is a simple and secure password manager designed to
            help you organize, manage, and protect your important passwords
            in one convenient place.
          </p>

        </div>
      </section>

      {/* About Section */}
      <section className="border-y border-white/10 bg-slate-900/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">

          {/* Left */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
              Why PassVault?
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything you need to manage your passwords
            </h2>

            <p className="mt-5 leading-7 text-slate-400">
              Remembering dozens of passwords can be difficult. Using the
              same password everywhere can also put your accounts at risk.
              PassVault provides a convenient place to manage your passwords
              while keeping the experience simple and easy to use.
            </p>

            <p className="mt-4 leading-7 text-slate-400">
              Whether you need to store login credentials, generate stronger
              passwords, or quickly access your saved accounts, PassVault
              keeps everything organized.
            </p>
          </div>

          {/* Right - Feature Card */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 text-3xl">🔒</div>
              <h3 className="text-lg font-semibold">
                Secure Storage
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Keep your important password information organized in one
                place.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 text-3xl">⚡</div>
              <h3 className="text-lg font-semibold">
                Easy Access
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Quickly find and manage your saved credentials whenever you
                need them.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 text-3xl">🔑</div>
              <h3 className="text-lg font-semibold">
                Password Generator
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Create strong and unique passwords for your accounts.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 text-3xl">✨</div>
              <h3 className="text-lg font-semibold">
                Simple Design
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                A clean interface designed to make password management
                straightforward.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-6 py-20">

        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-purple-400">
            How it works
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Password management made simple
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            PassVault keeps the process simple so you can spend less time
            remembering passwords and more time getting things done.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">

          {/* Step 1 */}
          <div className="relative rounded-2xl border border-white/10 bg-white/5 p-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-lg font-bold text-blue-400">
              01
            </div>

            <h3 className="text-xl font-semibold">
              Add your passwords
            </h3>

            <p className="mt-3 leading-6 text-slate-400">
              Store your account information in your password manager.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative rounded-2xl border border-white/10 bg-white/5 p-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-lg font-bold text-purple-400">
              02
            </div>

            <h3 className="text-xl font-semibold">
              Generate strong passwords
            </h3>

            <p className="mt-3 leading-6 text-slate-400">
              Use the password generator to create unique passwords for
              your accounts.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative rounded-2xl border border-white/10 bg-white/5 p-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-500/10 text-lg font-bold text-pink-400">
              03
            </div>

            <h3 className="text-xl font-semibold">
              Stay organized
            </h3>

            <p className="mt-3 leading-6 text-slate-400">
              Access and manage your credentials whenever you need them.
            </p>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-8 text-center sm:p-12">

          <h2 className="text-3xl font-bold sm:text-4xl">
            Take control of your passwords
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Keep your credentials organized and make better password
            security part of your everyday routine.
          </p>

          <Link
            to="/"
            className="mt-8 inline-block rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-7 py-3 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:scale-105"
          >
            Get Started →
          </Link>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 text-center">
        <p className="text-sm text-slate-500">
          © 2026 PassVault. Built for simpler password management.
        </p>
      </footer>

    </div>
  );
};

export default About;