"use client";

import { useMemo, useState } from "react";
import { Eye, Mail, Trash2 } from "lucide-react";
import type { ContactMessage, MessageStatus } from "@/types";
import { deleteMessage, updateMessageStatus } from "@/app/admin/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { AdminTable } from "./AdminTable";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Badge, Button, Select } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/utils";

const STATUS_VARIANT: Record<MessageStatus, "violet" | "default" | "success"> = {
  unread: "violet",
  read: "default",
  replied: "success",
};

export function MessagesManager({ messages }: { messages: ContactMessage[] }) {
  const { run, loading } = useAdminAction();
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const filtered = useMemo(
    () =>
      messages.filter((message) =>
        statusFilter === "all" ? true : message.status === statusFilter,
      ),
    [messages, statusFilter],
  );

  async function changeStatus(message: ContactMessage, status: MessageStatus) {
    const ok = await run(
      () => updateMessageStatus(message.id, status),
      "Message status updated",
    );
    if (ok && selected?.id === message.id) {
      setSelected({ ...selected, status });
    }
  }

  return (
    <>
      <AdminTable
        rows={filtered}
        keyFn={(row) => row.id}
        searchPlaceholder="Search by name, email, subject…"
        filterFn={(row, query) =>
          `${row.name} ${row.email} ${row.subject ?? ""} ${row.message}`
            .toLowerCase()
            .includes(query)
        }
        filters={
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 w-auto min-w-[140px] py-0"
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </Select>
        }
        emptyTitle="No messages yet"
        emptyDescription="Contact form submissions will appear here."
        columns={[
          {
            header: "Sender",
            cell: (row) => (
              <div>
                <p className="font-medium text-ink">{row.name}</p>
                <p className="text-xs text-subtle">{row.email}</p>
              </div>
            ),
          },
          {
            header: "Subject",
            cell: (row) => (
              <span className="text-xs text-ink">{row.subject || "—"}</span>
            ),
          },
          {
            header: "Status",
            cell: (row) => (
              <Badge variant={STATUS_VARIANT[row.status]}>{row.status}</Badge>
            ),
          },
          {
            header: "Received",
            cell: (row) => (
              <span className="font-mono text-[11px] text-subtle">
                {formatDateTime(row.created_at)}
              </span>
            ),
          },
          {
            header: "Actions",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1.5">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Read message"
                  onClick={() => {
                    setSelected(row);
                    if (row.status === "unread") void changeStatus(row, "read");
                  }}
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Delete message"
                  className="hover:text-rose-400"
                  onClick={() => setDeleteTarget(row)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || "Message detail"}
        description={selected ? `From ${selected.name} · ${selected.email}` : undefined}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-subtle">
              <Badge variant={STATUS_VARIANT[selected.status]}>
                {selected.status}
              </Badge>
              <span>{formatDateTime(selected.created_at)}</span>
            </div>

            <div className="whitespace-pre-line rounded-xl border border-token bg-[var(--bg-alt)] p-5 text-sm leading-relaxed text-ink">
              {selected.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-token pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-subtle">Status:</span>
                <Select
                  value={selected.status}
                  onChange={(e) =>
                    void changeStatus(selected, e.target.value as MessageStatus)
                  }
                  disabled={loading}
                  className="h-9 w-auto py-0"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </Select>
              </div>
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  `Re: ${selected.subject || "Your message"}`,
                )}`}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#6D3BCE] px-4 text-xs font-semibold text-white hover:bg-[#7E4BE0]"
              >
                <Mail className="h-3.5 w-3.5" /> Reply via Email
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await run(
            () => deleteMessage(deleteTarget.id),
            "Message deleted",
            () => setDeleteTarget(null),
          );
          if (ok) setDeleteTarget(null);
        }}
        loading={loading}
        title="Delete message?"
        description="This contact message will be permanently deleted."
      />
    </>
  );
}
