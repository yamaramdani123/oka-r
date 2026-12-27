import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicAboutSections, getPublicProfile } from "@/lib/supabase/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description: "The story, vision and interests behind Oka R.",
};

const KIND_LABELS: Record<string, string> = {
  story: "My Story",
  interest: "Interests",
  vision: "Vision",
  goal: "Goals",
  education_note: "Education Note",
  custom: "Perspective",
};

export default async function AboutPage() {
  const [profile, sections] = await Promise.all([
    getPublicProfile(),
    getPublicAboutSections(),
  ]);

  return (
    <>
      <PageHeader
        index="01"
        eyebrow="About"
        title="The person behind the work."
        description="A living profile shaped by craft, curiosity and the drive to build meaningful digital experiences."
      />

      <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <MotionReveal>
            <div className="bento-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
              <div className="relative mb-6 aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--bg-alt)]">
                {profile?.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 35vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid-pattern flex h-full w-full items-center justify-center">
                    <div className="glow-violet absolute inset-10 rounded-full blur-3xl" />
                    <span className="font-display text-gradient-violet relative text-8xl font-bold tracking-[-0.08em]">
                      OR
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <p className="font-display text-2xl font-bold tracking-tight text-ink">
                  {profile?.display_name || profile?.full_name || "Oka R"}
                </p>
                <p className="text-sm text-[#9B5CFF]">
                  {profile?.headline || "I Build Digital Experiences"}
                </p>
                {profile?.location && (
                  <p className="flex items-center gap-1.5 text-xs text-subtle">
                    <MapPin className="h-3.5 w-3.5" /> {profile.location}
                  </p>
                )}
                {profile?.bio && (
                  <p className="pt-3 text-sm leading-relaxed text-subtle">
                    {profile.bio}
                  </p>
                )}
                <p className="pt-2 font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                  Profile updated {formatDate(profile?.updated_at)}
                </p>
              </div>
            </div>
          </MotionReveal>

          <div className="space-y-5">
            {sections.length > 0 ? (
              sections.map((section, index) => (
                <MotionReveal key={section.id} delay={index * 0.06}>
                  <article className="bento-card rounded-2xl p-7 sm:p-9">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#9B5CFF]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="h-px w-8 bg-[#9B5CFF]/50" />
                      <span className="eyebrow">
                        {KIND_LABELS[section.kind] ?? "About"}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p className="mt-1 text-sm font-medium text-[#9B5CFF]">
                        {section.subtitle}
                      </p>
                    )}
                    <p className="mt-4 whitespace-pre-line text-sm leading-[1.8] text-subtle">
                      {section.body}
                    </p>
                  </article>
                </MotionReveal>
              ))
            ) : (
              <EmptyPublicState
                icon={<Sparkles className="h-5 w-5" />}
                title="About story is being written"
                description="Personal story, interests, vision and goals managed in the Admin Panel will be displayed here."
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
