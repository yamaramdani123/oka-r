import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Mail,
  Sparkles,
} from "lucide-react";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { HeroVisual } from "@/components/public/HeroVisual";
import { ProjectCard } from "@/components/public/ProjectCard";
import { SkillCard } from "@/components/public/SkillCard";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { ContactForm } from "@/components/public/ContactForm";
import {
  getPublicWebsiteSettings,
  getPublicAboutSections,
  getPublicCertificates,
  getPublicExperiences,
  getPublicProfile,
  getPublicProjects,
  getPublicSkills,
  getPublicSocialLinks,
} from "@/lib/supabase/data";
import { formatDate, safeExternalUrl } from "@/lib/utils";

const KIND_LABELS: Record<string, string> = {
  story: "My Story",
  interest: "Interests",
  vision: "Vision",
  goal: "Goals",
  education_note: "Education Note",
  custom: "Perspective",
};

function SectionHeading({
  index,
  eyebrow,
  title,
  accent = "violet",
  href,
  linkLabel,
}: {
  index: string;
  eyebrow: string;
  title: string;
  accent?: "violet" | "cyan";
  href: string;
  linkLabel: string;
}) {
  return (
    <MotionReveal>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#9B5CFF]">{index}</span>
            <span className="h-px w-10 bg-[#9B5CFF]/50" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-none font-bold tracking-[-0.05em] text-ink">
            {title}
            <span className={accent === "cyan" ? "text-[#22D3EE]" : "text-[#9B5CFF]"}>
              .
            </span>
          </h2>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-subtle transition hover:text-[#9B5CFF]"
        >
          {linkLabel} <ArrowDownRight className="h-4 w-4" />
        </Link>
      </div>
    </MotionReveal>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicWebsiteSettings();
  return {
    title: {
      absolute:
        settings.seo_title ||
        `${settings.site_title} — Personal Branding & Portfolio`,
    },
    description:
      settings.seo_description ||
      settings.site_description ||
      "Oka R — personal branding and portfolio.",
  };
}

export default async function HomePage() {
  const [profile, aboutSections, skills, projects, experiences, certificates, socialLinks] =
    await Promise.all([
      getPublicProfile(),
      getPublicAboutSections(),
      getPublicSkills(),
      getPublicProjects(),
      getPublicExperiences(),
      getPublicCertificates(),
      getPublicSocialLinks(),
    ]);

  const displayName = profile?.display_name || profile?.full_name || "Oka R";
  const headline = profile?.headline || "I Build Digital Experiences";
  const description =
    profile?.short_description ||
    "Independent creative technologist crafting thoughtful digital products, expressive interfaces and resilient systems.";

  const featuredProjects = projects
    .filter((project) => project.is_featured)
    .slice(0, 3);
  const showcase = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const skillPreview = skills.slice(0, 6);
  const aboutPreview = aboutSections[0] ?? null;
  const experiencePreview = experiences.slice(0, 3);
  const certificatePreview = certificates.slice(0, 3);
  const publicEmail = profile?.email_public;
  const validSocialLinks = socialLinks
    .map((link) => ({ ...link, href: safeExternalUrl(link.url) }))
    .filter((link): link is typeof link & { href: string } => Boolean(link.href));

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#6D3BCE]/14 blur-[120px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <MotionReveal delay={0.05}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#9B5CFF]/25 bg-[#6D3BCE]/8 px-3.5 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22D3EE]" />
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#9B5CFF] uppercase">
                  Personal Branding &amp; Portfolio
                </span>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.12}>
              <p className="mt-8 font-display text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.9] font-bold tracking-[-0.07em] text-ink">
                HELLO,
                <br />
                I&apos;M <span className="text-gradient-violet">{displayName.toUpperCase()}</span>
                <span className="text-[#22D3EE]">.</span>
              </p>
            </MotionReveal>

            <MotionReveal delay={0.2}>
              <h1 className="mt-6 max-w-xl font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">
                {headline}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-subtle">
                {description}
              </p>
            </MotionReveal>

            <MotionReveal delay={0.28}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#6D3BCE] px-6 text-sm font-semibold text-white shadow-[0_18px_42px_-16px_rgba(109,59,206,0.95)] transition hover:bg-[#7E4BE0]"
                >
                  Explore My Work <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-token bg-surface px-6 text-sm font-semibold text-ink transition hover:border-[#9B5CFF]/50 hover:text-[#9B5CFF]"
                >
                  Contact Me <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.35}>
              <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-token pt-6 font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-[#9B5CFF]" />
                  Design × Engineering
                </span>
                {profile?.location && <span>{profile.location}</span>}
                {profile?.available_for_work && (
                  <span className="text-[#22D3EE]">Available for collaboration</span>
                )}
              </div>
            </MotionReveal>
          </div>

          <MotionReveal delay={0.18} y={32}>
            <HeroVisual avatarUrl={profile?.avatar_url} name={displayName} />
          </MotionReveal>
        </div>
      </section>

      {/* ABOUT PREVIEW — 01 */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="01"
          eyebrow="About"
          title="The person behind the work"
          href="/about"
          linkLabel="More about me"
        />

        {aboutPreview || profile?.bio ? (
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <MotionReveal>
              <div className="bento-card flex h-full flex-col justify-between rounded-2xl p-8 sm:p-10">
                <div>
                  <span className="eyebrow">
                    {aboutPreview
                      ? (KIND_LABELS[aboutPreview.kind] ?? "About")
                      : "Profile"}
                  </span>
                  <h3 className="mt-5 font-display text-[clamp(1.7rem,3.5vw,2.8rem)] leading-[1.08] font-bold tracking-[-0.04em] text-ink">
                    {aboutPreview?.title ?? displayName}
                  </h3>
                  {aboutPreview?.subtitle && (
                    <p className="mt-3 text-sm font-medium text-[#9B5CFF]">
                      {aboutPreview.subtitle}
                    </p>
                  )}
                </div>
                <Link
                  href="/about"
                  className="mt-8 inline-flex w-fit items-center gap-2 rounded-xl border border-[#9B5CFF]/35 bg-[#6D3BCE]/10 px-5 py-2.5 text-sm font-semibold text-[#9B5CFF] transition hover:bg-[#6D3BCE]/20"
                >
                  Read full story <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.1}>
              <div className="bento-card h-full rounded-2xl p-8 sm:p-10">
                <p className="whitespace-pre-line text-base leading-[1.9] text-subtle">
                  {(aboutPreview?.body ?? profile?.bio ?? "").slice(0, 640)}
                  {(aboutPreview?.body ?? profile?.bio ?? "").length > 640
                    ? "…"
                    : ""}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {profile?.location && (
                    <span className="rounded-lg border border-token bg-[var(--bg-alt)] px-3 py-1.5 font-mono text-[11px] text-subtle">
                      {profile.location}
                    </span>
                  )}
                  {profile?.available_for_work && (
                    <span className="rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/8 px-3 py-1.5 font-mono text-[11px] text-[#22D3EE]">
                      Available for work
                    </span>
                  )}
                </div>
              </div>
            </MotionReveal>
          </div>
        ) : (
          <EmptyPublicState
            icon={<Sparkles className="h-5 w-5" />}
            title="About story is being written"
            description="Personal story, interests, vision and goals managed in the Admin Panel will appear here."
            ctaLabel="Visit About page"
            ctaHref="/about"
          />
        )}
      </section>

      {/* SKILLS PREVIEW — 02 */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="02"
          eyebrow="Capabilities"
          title="Skills & Tools"
          accent="cyan"
          href="/skills"
          linkLabel="All skills"
        />

        {skillPreview.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {skillPreview.map((skill, index) => (
              <MotionReveal key={skill.id} delay={index * 0.05}>
                <SkillCard skill={skill} />
              </MotionReveal>
            ))}
          </div>
        ) : (
          <EmptyPublicState
            title="No skills published yet"
            description="Skills will appear here as soon as they are added and published in the Skills Management admin panel."
            ctaLabel="View Skills page"
            ctaHref="/skills"
          />
        )}
      </section>

      {/* FEATURED PROJECTS — 03 */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="03"
          eyebrow="Selected Work"
          title="Featured Projects"
          href="/projects"
          linkLabel="View all projects"
        />

        {showcase.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {showcase.map((project, index) => (
              <MotionReveal
                key={project.id}
                delay={index * 0.07}
                className={index === 0 && showcase.length > 1 ? "md:col-span-2" : ""}
              >
                <ProjectCard project={project} featured={index === 0 && showcase.length > 1} />
              </MotionReveal>
            ))}
          </div>
        ) : (
          <EmptyPublicState
            title="Featured work is coming soon"
            description="Projects published from the admin panel will appear here automatically. Nothing is pre-filled — every showcase item is real."
            ctaLabel="Explore all projects"
            ctaHref="/projects"
          />
        )}
      </section>

      {/* EXPERIENCE PREVIEW — 04 */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="04"
          eyebrow="Journey"
          title="Experience"
          href="/experience"
          linkLabel="Full timeline"
        />

        {experiencePreview.length > 0 ? (
          <ol className="relative space-y-5 border-l border-token pl-8">
            {experiencePreview.map((item, index) => (
              <MotionReveal key={item.id} delay={index * 0.06}>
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
                  {item.description && (
                    <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-subtle">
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
            ctaLabel="View Experience"
            ctaHref="/experience"
          />
        )}
      </section>

      {/* CERTIFICATES PREVIEW — 05 */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="05"
          eyebrow="Credentials"
          title="Certificates"
          accent="cyan"
          href="/certificates"
          linkLabel="All certificates"
        />

        {certificatePreview.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {certificatePreview.map((item, index) => (
              <MotionReveal key={item.id} delay={index * 0.06}>
                <article className="bento-card flex h-full flex-col overflow-hidden rounded-2xl">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-alt)]">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid-pattern flex h-full items-center justify-center">
                        <Award className="h-12 w-12 text-[#9B5CFF]/60" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#22D3EE] uppercase">
                      {formatDate(item.issued_date, {
                        year: "numeric",
                        month: "short",
                      })}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#9B5CFF]">{item.issuer}</p>
                    {item.description && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-subtle">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              </MotionReveal>
            ))}
          </div>
        ) : (
          <EmptyPublicState
            icon={<Award className="h-5 w-5" />}
            title="No certificates published yet"
            description="Upload and publish certificates in the Admin Panel to build this gallery."
            ctaLabel="View Certificates"
            ctaHref="/certificates"
          />
        )}
      </section>

      {/* CONTACT — 06 */}
      <section id="contact" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          index="06"
          eyebrow="Contact"
          title="Let's build something meaningful"
          href="/contact"
          linkLabel="Contact page"
        />

        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <MotionReveal>
            <div className="relative h-full overflow-hidden rounded-3xl border border-[#9B5CFF]/25 bg-gradient-to-br from-[#6D3BCE]/18 via-[var(--surface-solid)] to-[#22D3EE]/10 p-8 sm:p-10">
              <div className="glow-violet pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full blur-3xl" />
              <div className="relative">
                <span className="eyebrow">Let&apos;s collaborate</span>
                <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.04] font-bold tracking-[-0.05em] text-ink">
                  Have an idea worth building?
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-subtle">
                  {profile?.available_for_work
                    ? "Currently open to new collaborations and interesting projects."
                    : "Feel free to reach out for collaborations, questions or conversations."}
                </p>

                <div className="mt-8 space-y-3">
                  {publicEmail && (
                    <a
                      href={`mailto:${publicEmail}`}
                      className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3 text-sm text-ink transition hover:border-[#9B5CFF]/50"
                    >
                      <span className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-[#9B5CFF]" />
                        {publicEmail}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-subtle" />
                    </a>
                  )}
                  {validSocialLinks.slice(0, 5).map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3 text-sm text-ink transition hover:border-[#9B5CFF]/50"
                    >
                      <span className="flex items-center gap-3">
                        <ArrowUpRight className="h-4 w-4 text-[#22D3EE]" />
                        {link.label ?? link.platform}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-subtle" />
                    </a>
                  ))}
                  {!publicEmail && validSocialLinks.length === 0 && (
                    <p className="rounded-xl border border-dashed border-token px-4 py-4 text-xs text-subtle">
                      Contact channels are managed in the Admin Panel. Use the
                      form to get in touch in the meantime.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.1}>
            <ContactForm />
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
