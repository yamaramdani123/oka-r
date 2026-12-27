import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import type { SocialLink, WebsiteSettings } from "@/types";
import { safeExternalUrl } from "@/lib/utils";

export function Footer({
  settings,
  socialLinks,
}: {
  settings: WebsiteSettings;
  socialLinks: SocialLink[];
}) {
  return (
    <footer className="relative mt-24 border-t border-token bg-[var(--bg-alt)]/50">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-[-0.05em] text-ink"
            >
              {settings.site_title}
              <span className="ml-1 text-[#9B5CFF]">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-subtle">
              {settings.site_description ??
                "Personal Branding & Portfolio — crafted with intention."}
            </p>
          </div>

          <div>
            <p className="eyebrow mb-4">Navigation</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-subtle transition hover:text-[#9B5CFF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">Connect</p>
            {socialLinks.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {socialLinks.map((link) => {
                  const href = safeExternalUrl(link.url);
                  if (!href) return null;
                  return (
                    <li key={link.id}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-subtle transition hover:text-[#9B5CFF]"
                      >
                        {link.label ?? link.platform}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm text-subtle transition hover:text-[#9B5CFF]"
              >
                Get in touch <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-token pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>{settings.footer_text ?? `${settings.site_title} — All rights reserved.`}</p>
          <p className="font-mono tracking-[0.15em] uppercase">
            Designed & built by {settings.site_title}
          </p>
        </div>
      </div>
    </footer>
  );
}
