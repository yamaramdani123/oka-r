import { MotionReveal } from "@/components/shared/MotionReveal";

export function PageHeader({
  index,
  eyebrow,
  title,
  description,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden pt-36 pb-14 sm:pt-44">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#6D3BCE]/15 blur-3xl" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <MotionReveal>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#9B5CFF]">{index}</span>
            <span className="h-px w-10 bg-[#9B5CFF]/50" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-bold tracking-[-0.055em] text-ink">
            {title}
          </h1>
          {description && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-subtle sm:text-lg">
              {description}
            </p>
          )}
        </MotionReveal>
      </div>
    </section>
  );
}
