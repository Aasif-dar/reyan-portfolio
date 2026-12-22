import { Suspense } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import type { Content } from "@/data/types";
import { requireAdmin } from "@/lib/auth";
import { readContent, staticContent } from "@/lib/content";
import { hasDb } from "@/lib/db";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center text-white/50">
          <Loader2 className="size-6 animate-spin" aria-label="Loading" />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdmin();

  let content: Content = staticContent;
  let database = false;
  let problem: string | null = null;
  if (hasDb()) {
    try {
      content = await readContent();
      database = true;
    } catch (error) {
      console.error("[admin] MongoDB unavailable:", error);
      problem = "Couldn't reach MongoDB, so this is the built-in content and it can't be edited. Check MONGODB_URI, and in Atlas allow this server's IP (Network Access).";
    }
  }
  const cloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() && process.env.CLOUDINARY_API_KEY?.trim() && process.env.CLOUDINARY_API_SECRET?.trim(),
  );

  const notice = problem && (
    <div role="alert" className="mb-8 flex gap-3 rounded-xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm text-amber-100">
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden />
      <p className="leading-relaxed">{problem}</p>
    </div>
  );

  return <AdminDashboard content={content} services={{ database, cloudinary }} notice={notice} />;
}
