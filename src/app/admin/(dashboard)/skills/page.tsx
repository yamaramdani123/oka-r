import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminSkillCategories, getAdminSkills } from "@/lib/supabase/data";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const instant = false;

export default async function AdminSkillsPage() {
  await requireAdmin();
  const [skills, categories] = await Promise.all([
    getAdminSkills(),
    getAdminSkillCategories(),
  ]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Skills Management"
        description="Add, edit, organize and publish your real skills. Everything here syncs automatically with the public Skills page."
      />
      <SkillsManager skills={skills} categories={categories} />
    </>
  );
}
