"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import {
  KloudspotLogo,
  SidebarMeshBackground,
} from "@/components/kloudspot-logo";

export default function LoginPage() {
  const router = useRouter();
  const { isReady, token, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && token) {
      router.replace("/dashboard");
    }
  }, [isReady, token, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await signIn({ email, password });
    } catch {
      setError("Unable to sign in. Check your email and password.");
      setIsSubmitting(false);
    }
  }

  if (!isReady || token) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#1f2428] px-4 text-slate-200">
        <p className="text-sm">Loading...</p>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#1f2428] px-4 py-10 sm:px-8">
      <Image
        src="/background_img.png"
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover select-none"
        aria-hidden="true"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-slate-950/45"
      />

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-between gap-10 lg:flex-row lg:gap-12">
        <div className="max-w-lg text-center lg:text-left">
          <h1 className="text-2xl font-semibold leading-snug tracking-tight text-white drop-shadow-sm sm:text-3xl">
            Welcome to the
            <br />
            Crowd Management System
          </h1>
        </div>

        <section className="w-full max-w-[360px] overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="relative flex h-24 items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#1d272c_0%,#153437_48%,#0a4a4a_100%)] px-6">
            <SidebarMeshBackground />
            <div className="relative z-10">
              <KloudspotLogo />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <div className="relative">
              <label
                htmlFor="email"
                className="absolute -top-2 left-3 bg-white px-1 text-xs font-medium text-slate-500"
              >
                Email / Login ID <span className="text-rose-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                aria-invalid={error !== null}
                className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="relative">
              <label
                htmlFor="password"
                className="absolute -top-2 left-3 z-10 bg-white px-1 text-xs font-medium text-slate-500"
              >
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                aria-invalid={error !== null}
                className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                {showPassword ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A9.8 9.8 0 0 1 12 4c5.5 0 9.5 4.2 10.5 8-.4 1.5-1.3 3-2.5 4.3M6.6 6.6C4.4 8 3 10.1 2.5 12c1 3.8 5 8 9.5 8 1.9 0 3.7-.6 5.2-1.6"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.5 12C3.5 8.2 7.5 4 12 4s8.5 4.2 9.5 8c-1 3.8-5 8-9.5 8s-8.5-4.2-9.5-8Z"
                    />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center rounded-md bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
