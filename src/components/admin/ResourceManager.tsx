"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { DefaultValues, FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ActionResult } from "@/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { AdminFormModal } from "./AdminFormModal";
import { AdminTable } from "./AdminTable";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";

export function ResourceManager<
  T extends { id: string },
  S extends z.ZodType<unknown, FieldValues>,
>({
  rows,
  columns,
  title,
  emptyTitle = "No records yet",
  emptyDescription = "Add your first entry to get started.",
  searchPlaceholder = "Search…",
  filterFn,
  filters,
  schema,
  defaultValues,
  toFormValues,
  saveAction,
  deleteAction,
  renderFields,
  modalWide = false,
  addLabel = "Add",
}: {
  rows: T[];
  columns: Array<{
    header: string;
    cell: (row: T) => ReactNode;
    className?: string;
  }>;
  title: string;
  emptyTitle?: string;
  emptyDescription?: string;
  searchPlaceholder?: string;
  filterFn?: (row: T, query: string) => boolean;
  filters?: ReactNode;
  schema: S;
  defaultValues: z.input<S>;
  toFormValues: (row: T) => z.input<S>;
  saveAction: (input: unknown) => Promise<ActionResult<unknown>>;
  deleteAction: (id: string) => Promise<ActionResult>;
  renderFields: (form: {
    register: ReturnType<
      typeof useForm<z.input<S>, unknown, z.output<S>>
    >["register"];
    watch: ReturnType<typeof useForm<z.input<S>, unknown, z.output<S>>>["watch"];
    setValue: ReturnType<
      typeof useForm<z.input<S>, unknown, z.output<S>>
    >["setValue"];
    errors: ReturnType<
      typeof useForm<z.input<S>, unknown, z.output<S>>
    >["formState"]["errors"];
  }) => ReactNode;
  modalWide?: boolean;
  addLabel?: string;
}) {
  const { run, loading } = useAdminAction();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as DefaultValues<z.input<S>>,
  });

  function openModal(row?: T) {
    form.reset(row ? toFormValues(row) : defaultValues);
    setEditing(row ?? null);
    setOpen(true);
  }

  async function onSubmit(values: z.output<S>) {
    const ok = await run(
      () => saveAction(values),
      editing ? `${title} updated` : `${title} created`,
      () => setOpen(false),
    );
    if (ok) form.reset(defaultValues);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const ok = await run(
      () => deleteAction(deleteTarget.id),
      `${title} deleted`,
      () => setDeleteTarget(null),
    );
    if (ok) setDeleteTarget(null);
  }

  return (
    <>
      <AdminTable
        rows={rows}
        keyFn={(row) => row.id}
        columns={[
          ...columns,
          {
            header: "Actions",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1.5">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Edit ${title}`}
                  onClick={() => openModal(row)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${title}`}
                  className="hover:text-rose-400"
                  onClick={() => setDeleteTarget(row)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
        searchPlaceholder={searchPlaceholder}
        filterFn={filterFn}
        filters={filters}
        actions={
          <Button onClick={() => openModal()}>
            <Plus className="h-4 w-4" /> {addLabel}
          </Button>
        }
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />

      <AdminFormModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${title}` : `Add ${title}`}
        onSubmit={form.handleSubmit(onSubmit)}
        loading={loading}
        wide={modalWide}
      >
        {renderFields({
          register: form.register,
          watch: form.watch,
          setValue: form.setValue,
          errors: form.formState.errors,
        })}
      </AdminFormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={loading}
        title={`Delete ${title}?`}
        description="This record will be permanently deleted. This action cannot be undone."
      />
    </>
  );
}
