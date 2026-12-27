import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminCertificates } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CertificatesManager } from "@/components/admin/CertificatesManager";

export const instant = false;

export default async function AdminCertificatesPage() {
  await requireAdmin();
  const certificates = await getAdminCertificates();

  return (
    <>
      <AdminPageHeader
        eyebrow="Credentials"
        title="Certificates Management"
        description="Upload certificate images and manage issuer, date, credential ID and verification links."
      />
      <CertificatesManager certificates={certificates} />
    </>
  );
}
