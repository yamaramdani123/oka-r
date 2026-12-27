/* eslint-disable @next/next/no-img-element */
import type { SkillWithCategory } from "@/types";
import { cn } from "@/lib/utils";

export function SkillCard({ skill }: { skill: SkillWithCategory }) {
  return (
    <div className="bento-card flex items-center gap-3.5 rounded-xl p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#9B5CFF]/25 bg-[#6D3BCE]/10">
        {skill.icon_url ? (
          <img
            src={skill.icon_url}
            alt=""
            className="h-6 w-6 object-contain"
            loading="lazy"
          />
        ) : (
          <span className="font-display text-sm font-bold text-[#9B5CFF]">
            {skill.name.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{skill.name}</p>
        {skill.category && (
          <p className="truncate text-[11px] text-subtle">{skill.category.name}</p>
        )}
      </div>
      {skill.proficiency_level && (
        <span
          className={cn(
            "shrink-0 rounded-full border border-[#9B5CFF]/25 bg-[#6D3BCE]/10 px-2 py-0.5 font-mono text-[10px] text-[#9B5CFF]",
          )}
        >
          {skill.proficiency_level}
        </span>
      )}
    </div>
  );
}
