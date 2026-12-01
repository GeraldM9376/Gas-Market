import Link from "next/link";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex text-sm font-semibold text-slate-600 transition hover:text-slate-950"
        >
          Gas Market
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Account access
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in to access your Gas Market account and dashboard.
            </p>
          </div>

          <LoginForm />
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Secure account access powered by Gas Market.
        </p>
      </div>
    </main>
  );
}