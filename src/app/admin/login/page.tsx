import { Suspense } from "react";
import { redirect } from "next/navigation";
import { hasAdminPassword, isAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/50 sm:p-8">
        <p className="text-xs font-medium tracking-[0.2em] text-mint uppercase">Portfolio</p>
        <h1 className="mt-1 mb-6 font-display text-4xl text-white uppercase">Admin</h1>
        <Suspense fallback={<div className="h-40" />}>
          <LoginGate />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginGate() {
  if (await isAdmin()) redirect("/admin");
  if (!hasAdminPassword()) {
    return (
      <p className="text-sm leading-relaxed text-white/70">
        Sign-in is turned off. Add <code className="text-mint">ADMIN_PASSWORD=…</code> to <code className="text-mint">.env.local</code>{" "}
        (or your host&apos;s environment variables) and restart the server.
      </p>
    );
  }
  return <LoginForm />;
}
