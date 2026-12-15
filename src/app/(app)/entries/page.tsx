"use client";

import { useAuth } from "@/auth/auth-context";

export default function EntriesPage() {
  const { isReady, token } = useAuth();

  if (!isReady || !token) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Checking session...
      </main>
    );
  }

  return (
    <main>
      <h1>Entries</h1>
    </main>
  );
}
