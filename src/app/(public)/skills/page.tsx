import type { Metadata } from "next";
import { Layers3 } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { SkillCard } from "@/components/public/SkillCard";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicSkillCategories, getPublicSkills } from "@/lib/supabase/data";
import type { SkillWithCategory } from "@/types";

export const metadata: Metadata = {
  title: "Skills",
  description: "Real skills and technologies, curated through the admin panel.",
};

export default async function SkillsPage() {
  const [skills, categories] = await Promise.all([
    getPublicSkills(),
    getPublicSkillCategories(),
  ]);

  const grouped = new Map<string, SkillWithCategory[]>();
  const uncategorized: SkillWithCategory[] = [];

  for (const skill of skills) {
    const key = skill.category_id ?? "uncategorized";
    if (!skill.category_id) {
      uncategorized.push(skill);
    } else {
      const list = grouped.get(key) ?? [];
      list.push(skill);
      grouped.set(key, list);
    }
  }

  const orderedCategories = categories.filter((category) =>
    grouped.has(category.id),
  );

  return (
    <>
      <PageHeader
        index="02"
        eyebrow="Skills"
        title="Tools of the craft."
        description="Only skills explicitly added and published by the owner appear here — no sample data, no invented percentages."
      />

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        {skills.length === 0 ? (
          <EmptyPublicState
            icon={<Layers3 className="h-5 w-5" />}
            title="No skills published yet"
            description="This space is intentionally empty. Add skills in /admin/skills, choose a category, set Draft or Published, and they will appear here automatically."
          />
        ) : (
          <div className="space-y-14">
            {orderedCategories.map((category, index) => (
              <MotionReveal key={category.id} delay={index * 0.05}>
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-token pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#9B5CFF]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                        {category.name}
                      </h2>
                    </div>
                    {category.description && (
                      <p className="mt-1 text-sm text-subtle">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-subtle">
                    {grouped.get(category.id)?.length ?? 0} skills
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped.get(category.id)?.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                </div>
              </MotionReveal>
            ))}

            {uncategorized.length > 0 && (
              <MotionReveal>
                <div className="mb-6 border-b border-token pb-4">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                    Other Skills
                  </h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {uncategorized.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                </div>
              </MotionReveal>
            )}
          </div>
        )}
      </section>
    </>
  );
}
