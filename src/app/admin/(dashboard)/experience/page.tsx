import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminExperiences } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ExperienceManager } from "@/components/admin/ExperienceManager";

export const instant = false;

export default async function AdminExperiencePage() {
  await requireAdmin();
  const experiences = await getAdminExperiences();

  return (
    <>
      <AdminPageHeader
        eyebrow="Journey"
        title="Experience Management"
        description="Manage work history, project experience and timeline entries."
      />
      <ExperienceManager experiences={experiences} />
    </>
  );
}
