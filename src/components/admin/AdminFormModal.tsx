"use client";

import type { FormEvent, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";

export function AdminFormModal({
  open,
  onClose,
  title,
  description,
  onSubmit,
  children,
  loading,
  submitLabel = "Save",
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  loading: boolean;
  submitLabel?: string;
  wide?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      maxWidth={wide ? "max-w-3xl" : "max-w-xl"}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          {children}
        </div>
        <div className="flex justify-end gap-2 border-t border-token pt-4">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              submitLabel
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
