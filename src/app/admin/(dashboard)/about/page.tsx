import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminAboutSections } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AboutManager } from "@/components/admin/AboutManager";

export const instant = false;

export default async function AdminAboutPage() {
  await requireAdmin();
  const sections = await getAdminAboutSections();

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="About Management"
        description="Write your story, interests, vision, goals and supporting notes. Reorder sections with display order."
      />
      <AboutManager sections={sections} />
    </>
  );
}
