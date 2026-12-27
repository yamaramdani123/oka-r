"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, LogIn, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/navigation";

export function Navbar({
  logoUrl,
  siteTitle = "OKA R",
}: {
  logoUrl?: string | null;
  siteTitle?: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-token bg-[var(--nav-bg)] backdrop-blur-xl shadow-[0_10px_40px_-24px_rgba(0,0,0,0.6)]"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.04em] text-ink"
          aria-label={`${siteTitle} — Home`}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={siteTitle}
              className="h-8 w-8 rounded-lg object-contain"
            />
          ) : (
            <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6D3BCE] to-[#9B5CFF] text-sm font-bold text-white shadow-[0_8px_24px_-8px_rgba(155,92,255,0.9)] transition group-hover:scale-105">
              OR
            </span>
          )}
          <span>{siteTitle}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                isActive(item.href)
                  ? "text-ink"
                  : "text-subtle hover:text-ink",
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="absolute inset-0 -z-10 rounded-lg border border-[#9B5CFF]/25 bg-[#6D3BCE]/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/admin/login"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-token bg-surface px-3.5 text-xs font-medium text-subtle transition hover:border-[#9B5CFF]/45 hover:text-[#9B5CFF]"
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </Link>
          <ThemeToggle />
          <Link
            href="/contact"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6D3BCE] px-4 text-xs font-semibold text-white shadow-[0_10px_28px_-12px_rgba(109,59,206,0.9)] transition hover:bg-[#7E4BE0]"
          >
            Let&apos;s Talk
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-token bg-surface text-ink"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-token bg-[var(--surface-solid)]/98 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4 sm:px-8">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    isActive(item.href)
                      ? "bg-[#6D3BCE]/12 text-[#9B5CFF]"
                      : "text-subtle hover:bg-[var(--bg-alt)] hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-token bg-surface text-sm font-medium text-subtle transition hover:border-[#9B5CFF]/45 hover:text-[#9B5CFF]"
              >
                <LogIn className="h-4 w-4" /> Login
              </Link>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#6D3BCE] text-sm font-semibold text-white"
              >
                Let&apos;s Talk <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
