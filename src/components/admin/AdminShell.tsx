"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { signOutAction } from "@/app/admin/actions";
import { cn, initials } from "@/lib/utils";
import type { AdminSession } from "@/lib/supabase/auth";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Profile", href: "/admin/profile", icon: User },
  { label: "About", href: "/admin/about", icon: FileText },
  { label: "Skills", href: "/admin/skills", icon: Sparkles },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Certificates", href: "/admin/certificates", icon: Award },
  { label: "Contact Settings", href: "/admin/contact", icon: MessageSquare },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
] as const;

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOutAction();
    router.push("/admin/login");
    router.refresh();
  }

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-token px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6D3BCE] to-[#9B5CFF] text-xs font-bold text-white">
            OR
          </span>
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-ink">
              Oka R
            </p>
            <p className="font-mono text-[9px] tracking-[0.18em] text-subtle uppercase">
              Admin Panel
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-subtle lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, "exact" in item ? item.exact : false);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
                active
                  ? "border border-[#9B5CFF]/30 bg-[#6D3BCE]/14 text-[#9B5CFF]"
                  : "border border-transparent text-subtle hover:bg-[var(--bg-alt)] hover:text-ink",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-token p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#9B5CFF]/30 bg-[#6D3BCE]/15 font-display text-xs font-bold text-[#9B5CFF]">
            {initials(session.profile.full_name || session.user.email)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">
              {session.profile.full_name || "Administrator"}
            </p>
            <p className="truncate text-[11px] text-subtle">
              {session.user.email}
            </p>
          </div>
        </div>
        <ButtonSignOut signingOut={signingOut} onSignOut={handleSignOut} />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-alt)]/45">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-token bg-[var(--surface-solid)] lg:block">
        {navContent}
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative h-full w-64 border-r border-token bg-[var(--surface-solid)]"
            >
              {navContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-token bg-[var(--nav-bg)] px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-token text-ink lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-[#9B5CFF]/25 bg-[#6D3BCE]/10 px-3 py-1 text-[11px] font-medium text-[#9B5CFF] sm:flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="capitalize">{session.profile.role} access</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="hidden h-9 items-center rounded-lg border border-token px-3 text-xs font-medium text-subtle transition hover:border-[#9B5CFF]/40 hover:text-ink sm:inline-flex"
            >
              View Website
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}

function ButtonSignOut({
  signingOut,
  onSignOut,
}: {
  signingOut: boolean;
  onSignOut: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSignOut}
      disabled={signingOut}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-token px-3 py-2 text-xs font-medium text-subtle transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
    >
      <LogOut className="h-3.5 w-3.5" />
      {signingOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
