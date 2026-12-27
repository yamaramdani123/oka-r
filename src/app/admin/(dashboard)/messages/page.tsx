import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminMessages } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const instant = false;

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await getAdminMessages();

  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Messages Management"
        description="Read visitor messages, track email notification delivery and update statuses."
      />
      <MessagesManager messages={messages} />
    </>
  );
}
