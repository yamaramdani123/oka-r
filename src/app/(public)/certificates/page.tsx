import type { Metadata } from "next";
import Image from "next/image";
import { Award, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicCertificates } from "@/lib/supabase/data";
import { formatDate, safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Certifications and credentials earned by Oka R.",
};

export default async function CertificatesPage() {
  const certificates = await getPublicCertificates();

  return (
    <>
      <PageHeader
        index="05"
        eyebrow="Credentials"
        title="Certificates & recognition."
        description="Verified milestones and continuous learning, curated from the admin panel."
      />

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        {certificates.length === 0 ? (
          <EmptyPublicState
            icon={<Award className="h-5 w-5" />}
            title="No certificates published yet"
            description="Upload and publish certificates in the Admin Panel to build this gallery."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((item, index) => {
              const verify = safeExternalUrl(item.verification_url);
              return (
                <MotionReveal key={item.id} delay={Math.min(index * 0.06, 0.3)}>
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
                        <p className="mt-3 text-xs leading-relaxed text-subtle">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                        {item.credential_id && (
                          <span className="font-mono text-[10px] text-subtle">
                            ID: {item.credential_id}
                          </span>
                        )}
                        {verify && (
                          <a
                            href={verify}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#9B5CFF] hover:text-[#22D3EE]"
                          >
                            Verify <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </MotionReveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
