import Link from "next/link";
import RegisterForm from "./register-form";

export default function BusinessRegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mb-8 inline-flex text-sm font-semibold text-slate-600 transition hover:text-slate-950"
        >
          Gas Market
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Business onboarding
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Register your gas business
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Create your account and submit your business for review on Gas Market.
            </p>
          </div>

          <RegisterForm />

          <p className="mt-7 text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-slate-950 underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}