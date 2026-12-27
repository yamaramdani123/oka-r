import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminEducation } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EducationManager } from "@/components/admin/EducationManager";

export const instant = false;

export default async function AdminEducationPage() {
  await requireAdmin();
  const education = await getAdminEducation();

  return (
    <>
      <AdminPageHeader
        eyebrow="Journey"
        title="Education Management"
        description="Manage institutions, degrees, years and descriptions."
      />
      <EducationManager education={education} />
    </>
  );
}
