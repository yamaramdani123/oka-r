import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/supabase/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Skeleton } from "@/components/ui/primitives";

export const instant = false;

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const { next } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-5 py-12">
      <div className="grid-pattern pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="glow-violet pointer-events-none absolute left-1/4 top-10 h-80 w-80 rounded-full blur-[110px]" />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs text-subtle transition hover:text-[#9B5CFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to website
        </Link>

        <div className="bento-card rounded-3xl p-8 sm:p-10">
          <div className="mb-8 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D3BCE] to-[#9B5CFF] font-display text-lg font-bold text-white shadow-[0_12px_30px_-10px_rgba(155,92,255,0.9)]">
              OR
            </span>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-ink">
                Oka R
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-subtle uppercase">
                Admin Panel · Authorized access only
              </p>
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Welcome back
          </h1>
          <p className="mt-1.5 mb-7 text-sm text-subtle">
            Sign in to manage your personal branding content.
          </p>

          <AdminLoginForm nextPath={next} />

          <div className="mt-7 flex items-center gap-2 border-t border-token pt-5 text-[11px] text-subtle">
            <ShieldCheck className="h-4 w-4 text-[#9B5CFF]" />
            Protected by Supabase Auth, server-side role checks &amp; RLS.
          </div>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas p-10"><Skeleton className="mx-auto h-96 max-w-md rounded-3xl" /></div>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
