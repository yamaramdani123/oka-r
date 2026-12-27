import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GitBranch, ExternalLink } from "lucide-react";
import type { Project } from "@/types";
import { safeExternalUrl } from "@/lib/utils";

export function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  const demo = safeExternalUrl(project.demo_url);
  const repo = safeExternalUrl(project.repo_url);

  return (
    <article
      className={`bento-card group relative flex flex-col overflow-hidden rounded-2xl ${
        featured ? "md:col-span-2" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[var(--bg-alt)] ${
          featured ? "aspect-[16/9]" : "aspect-[16/10]"
        }`}
      >
        {project.thumbnail_url ? (
          <Image
            src={project.thumbnail_url}
            alt={project.title}
            fill
            unoptimized
            sizes={featured ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="grid-pattern relative flex h-full w-full items-center justify-center">
            <div className="glow-violet absolute inset-8 rounded-full blur-2xl" />
            <span className="font-display text-gradient-violet relative text-5xl font-bold tracking-tight opacity-80">
              {project.title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          {project.category && (
            <span className="glass rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-ink uppercase">
              {project.category}
            </span>
          )}
          {project.is_featured && (
            <span className="rounded-full bg-[#6D3BCE] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-white uppercase">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
              <Link
                href={`/projects/${project.slug}`}
                className="transition hover:text-[#9B5CFF]"
              >
                {project.title}
              </Link>
            </h3>
            {project.summary && (
              <p className="mt-2 text-sm leading-relaxed text-subtle">
                {project.summary}
              </p>
            )}
          </div>
          <Link
            href={`/projects/${project.slug}`}
            aria-label={`View ${project.title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-token text-subtle transition group-hover:border-[#9B5CFF]/50 group-hover:text-[#9B5CFF]"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-token bg-[var(--bg-alt)] px-2 py-1 font-mono text-[10px] text-subtle"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {(demo || repo) && (
          <div className="mt-auto flex items-center gap-4 pt-5">
            {demo && (
              <a
                href={demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9B5CFF] transition hover:text-[#22D3EE]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Live Demo
              </a>
            )}
            {repo && (
              <a
                href={repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-subtle transition hover:text-ink"
              >
                <GitBranch className="h-3.5 w-3.5" /> Source
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
