import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { ContactForm } from "@/components/public/ContactForm";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicProfile, getPublicSocialLinks } from "@/lib/supabase/data";
import { safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Oka R for collaborations, projects and conversations.",
};

export default async function ContactPage() {
  const [profile, socialLinks] = await Promise.all([
    getPublicProfile(),
    getPublicSocialLinks(),
  ]);

  const publicEmail = profile?.email_public;
  const whatsapp = socialLinks.find((link) =>
    /whatsapp/i.test(`${link.platform} ${link.label ?? ""}`),
  );

  return (
    <>
      <PageHeader
        index="06"
        eyebrow="Contact"
        title="Let's build something meaningful."
        description="Have a project, an idea, or simply want to say hello? Send a message and it will land straight in my inbox."
      />

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <MotionReveal>
          <div className="space-y-5">
            <div className="bento-card rounded-2xl p-7">
              <span className="eyebrow">Direct channels</span>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
                Reach out
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-subtle">
                {profile?.available_for_work
                  ? "Currently open to new collaborations and interesting projects."
                  : "Feel free to reach out for collaborations, questions or conversations."}
              </p>

              <div className="mt-7 space-y-3">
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

                {socialLinks.map((link) => {
                  const href = safeExternalUrl(link.url);
                  if (!href) return null;
                  return (
                    <a
                      key={link.id}
                      href={href}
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
                  );
                })}

                {!publicEmail && socialLinks.length === 0 && (
                  <p className="rounded-xl border border-dashed border-token px-4 py-4 text-xs text-subtle">
                    Contact channels are managed in the Admin Panel. Use the form
                    to get in touch in the meantime.
                  </p>
                )}
              </div>
            </div>

            {whatsapp && safeExternalUrl(whatsapp.url) && (
              <Link
                href={safeExternalUrl(whatsapp.url)!}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-5 text-sm font-medium text-emerald-500 transition hover:bg-emerald-500/14"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </MotionReveal>

        <MotionReveal delay={0.1}>
          <ContactForm />
        </MotionReveal>
      </section>
    </>
  );
}
