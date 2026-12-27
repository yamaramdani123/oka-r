import type { Metadata } from "next";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import {
  getPublicSocialLinks,
  getPublicWebsiteSettings,
} from "@/lib/supabase/data";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicWebsiteSettings();
  const title = settings.seo_title || `${settings.site_title} — Personal Branding & Portfolio`;
  const description =
    settings.seo_description ||
    settings.site_description ||
    "Personal branding and portfolio.";
  const ogImage = settings.og_image_url || undefined;

  return {
    title: { default: title, template: `%s | ${settings.site_title}` },
    description,
    openGraph: {
      title,
      description,
      siteName: settings.site_title,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, socialLinks] = await Promise.all([
    getPublicWebsiteSettings(),
    getPublicSocialLinks(),
  ]);

  return (
    <div className="relative flex min-h-screen flex-col bg-canvas">
      {settings.navbar_visible && (
        <Navbar logoUrl={settings.logo_url} siteTitle={settings.site_title} />
      )}
      <main className="flex-1">{children}</main>
      <Footer settings={settings} socialLinks={socialLinks} />
    </div>
  );
}
