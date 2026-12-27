import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, GitBranch } from "lucide-react";
import { getPublicProjectBySlug } from "@/lib/supabase/data";
import { safeExternalUrl } from "@/lib/utils";
import { Skeleton } from "@/components/ui/primitives";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicProjectBySlug(slug);
  if (!result) return { title: "Project not found" };
  return {
    title: result.project.title,
    description: result.project.summary ?? result.project.description ?? undefined,
    openGraph: {
      title: result.project.title,
      description: result.project.summary ?? undefined,
      images: result.project.thumbnail_url
        ? [{ url: result.project.thumbnail_url }]
        : undefined,
    },
  };
}

async function ProjectDetailContent({ slug }: { slug: string }) {
  const result = await getPublicProjectBySlug(slug);
  if (!result) notFound();

  const { project, images } = result;
  const demo = safeExternalUrl(project.demo_url);
  const repo = safeExternalUrl(project.repo_url);

  return (
    <article className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
      <Link
        href="/projects"
        className="mb-10 inline-flex items-center gap-2 text-sm text-subtle transition hover:text-[#9B5CFF]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        {project.category && <span className="eyebrow">{project.category}</span>}
        {project.is_featured && (
          <span className="rounded-full bg-[#6D3BCE] px-2.5 py-0.5 font-mono text-[10px] text-white uppercase">
            Featured
          </span>
        )}
      </div>

      <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,5rem)] leading-[1.02] font-bold tracking-[-0.055em] text-ink">
        {project.title}
      </h1>
      {project.summary && (
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-subtle">
          {project.summary}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {demo && (
          <a
            href={demo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6D3BCE] px-5 text-sm font-semibold text-white transition hover:bg-[#7E4BE0]"
          >
            <ExternalLink className="h-4 w-4" /> Live Demo
          </a>
        )}
        {repo && (
          <a
            href={repo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-token bg-surface px-5 text-sm font-semibold text-ink transition hover:border-[#9B5CFF]/50"
          >
            <GitBranch className="h-4 w-4" /> GitHub Repository
          </a>
        )}
      </div>

      <div className="bento-card relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl bg-[var(--bg-alt)]">
        {project.thumbnail_url ? (
          <Image
            src={project.thumbnail_url}
            alt={project.title}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
            priority
          />
        ) : (
          <div className="grid-pattern flex h-full items-center justify-center">
            <span className="font-display text-gradient-violet text-7xl font-bold">
              {project.title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {project.description && (
        <section className="mt-14">
          <span className="eyebrow">Overview</span>
          <div className="mt-4 whitespace-pre-line text-base leading-[1.85] text-subtle">
            {project.description}
          </div>
        </section>
      )}

      {project.technologies.length > 0 && (
        <section className="mt-12">
          <span className="eyebrow">Technologies</span>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-[#9B5CFF]/25 bg-[#6D3BCE]/10 px-3 py-1.5 font-mono text-xs text-[#9B5CFF]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {images.length > 0 && (
        <section className="mt-14">
          <span className="eyebrow">Gallery</span>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {images.map((image) => (
              <figure
                key={image.id}
                className="bento-card overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] bg-[var(--bg-alt)]">
                  <Image
                    src={image.image_url}
                    alt={image.caption ?? project.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                {image.caption && (
                  <figcaption className="px-4 py-3 text-xs text-subtle">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      <div className="mt-16 border-t border-token pt-8">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#9B5CFF] transition hover:text-[#22D3EE]"
        >
          Interested in something like this? Let&apos;s talk{" "}
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

export default function ProjectDetailPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6 px-5 pt-36 sm:px-8">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
      }
    >
      <ParamsResolver params={params} />
    </Suspense>
  );
}

async function ParamsResolver({ params }: Props) {
  const { slug } = await params;
  return <ProjectDetailContent slug={slug} />;
}
