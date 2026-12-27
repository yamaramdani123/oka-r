import type { Metadata } from "next";
import { Briefcase, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicEducation, getPublicExperiences } from "@/lib/supabase/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Experience & Education",
  description: "Career timeline, project experience and education of Oka R.",
};

export default async function ExperiencePage() {
  const [experiences, education] = await Promise.all([
    getPublicExperiences(),
    getPublicEducation(),
  ]);

  return (
    <>
      <PageHeader
        index="04"
        eyebrow="Journey"
        title="Experience & education."
        description="A chronological record of roles, projects, learning and milestones — managed from the admin panel."
      />

      <section className="mx-auto max-w-5xl px-5 pb-14 sm:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Briefcase className="h-5 w-5 text-[#9B5CFF]" />
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            Experience
          </h2>
        </div>

        {experiences.length > 0 ? (
          <ol className="relative space-y-6 border-l border-token pl-8">
            {experiences.map((item, index) => (
              <MotionReveal key={item.id} delay={index * 0.05}>
                <li className="bento-card relative rounded-2xl p-6 sm:p-7">
                  <span className="absolute -left-[39px] top-8 flex h-4 w-4 items-center justify-center rounded-full border border-[#9B5CFF] bg-[var(--bg)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9B5CFF]" />
                  </span>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {item.position}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#9B5CFF]">
                        {item.organization}
                      </p>
                    </div>
                    <span className="rounded-full border border-token bg-[var(--bg-alt)] px-3 py-1 font-mono text-[10px] tracking-wider text-subtle uppercase">
                      {item.is_current
                        ? `${formatDate(item.start_date, { year: "numeric", month: "short" })} — Present`
                        : `${formatDate(item.start_date, { year: "numeric", month: "short" })} — ${formatDate(item.end_date, { year: "numeric", month: "short" })}`}
                    </span>
                  </div>
                  {item.employment_type && (
                    <p className="mt-2 font-mono text-[11px] text-subtle uppercase">
                      {item.employment_type}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-subtle">
                      {item.description}
                    </p>
                  )}
                </li>
              </MotionReveal>
            ))}
          </ol>
        ) : (
          <EmptyPublicState
            icon={<Briefcase className="h-5 w-5" />}
            title="No experience published yet"
            description="Work history and project experience added in the Admin Panel will appear in this timeline."
          />
        )}
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-12 sm:px-8">
        <div className="mb-8 flex items-center gap-3">
          <GraduationCap className="h-5 w-5 text-[#22D3EE]" />
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            Education
          </h2>
        </div>

        {education.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {education.map((item, index) => (
              <MotionReveal key={item.id} delay={index * 0.05}>
                <div className="bento-card h-full rounded-2xl p-6">
                  <p className="font-mono text-xs text-[#22D3EE]">
                    {item.start_year ?? "—"} — {item.end_year ?? "Present"}
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                    {item.degree}
                  </h3>
                  <p className="mt-1 text-sm text-[#9B5CFF]">
                    {item.institution}
                  </p>
                  {item.field_of_study && (
                    <p className="mt-1 text-xs text-subtle">
                      {item.field_of_study}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-4 text-sm leading-relaxed text-subtle">
                      {item.description}
                    </p>
                  )}
                </div>
              </MotionReveal>
            ))}
          </div>
        ) : (
          <EmptyPublicState
            icon={<GraduationCap className="h-5 w-5" />}
            title="No education published yet"
            description="Academic background added in the Admin Panel will be displayed here."
          />
        )}
      </section>
    </>
  );
}
