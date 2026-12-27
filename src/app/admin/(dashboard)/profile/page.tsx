import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminProfile } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const instant = false;

export default async function AdminProfilePage() {
  await requireAdmin();
  const profile = await getAdminProfile();

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Profile Management"
        description="Manage your identity, photo, headline and personal information shown across the website."
      />
      <ProfileForm profile={profile} />
    </>
  );
}
