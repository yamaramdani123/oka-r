import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminSocialLinks } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ContactSettingsManager } from "@/components/admin/ContactSettingsManager";

export const instant = false;

export default async function AdminContactPage() {
  await requireAdmin();
  const links = await getAdminSocialLinks();

  return (
    <>
      <AdminPageHeader
        eyebrow="Contact"
        title="Contact Settings"
        description="Manage social media, WhatsApp and other channels shown on the public Contact page."
      />
      <ContactSettingsManager links={links} />
    </>
  );
}
