import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";

export function EmptyPublicState({
  title,
  description,
  icon,
  ctaLabel = "Get in touch",
  ctaHref = "/contact",
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <EmptyState
      icon={icon ?? <Sparkles className="h-5 w-5" />}
      title={title}
      description={description}
      action={
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#9B5CFF]/35 bg-[#6D3BCE]/10 px-4 py-2 text-xs font-semibold text-[#9B5CFF] transition hover:bg-[#6D3BCE]/20"
        >
          {ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    />
  );
}
