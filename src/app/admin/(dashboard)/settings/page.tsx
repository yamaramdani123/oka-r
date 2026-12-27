import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminWebsiteSettings } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { WebsiteSettingsForm } from "@/components/admin/WebsiteSettingsForm";

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getAdminWebsiteSettings();

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Website Settings"
        description="Control branding, logo, favicon, colors, navbar, footer and SEO metadata."
      />
      <WebsiteSettingsForm settings={settings} />
    </>
  );
}
