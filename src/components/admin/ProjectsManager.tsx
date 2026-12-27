"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { projectSchema } from "@/lib/validations";
import type { z } from "zod";
import type { Project, ProjectImage } from "@/types";
import {
  saveProject,
  deleteProject,
  addProjectImage,
  deleteProjectImage,
} from "@/app/admin/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useToast } from "@/hooks/useToast";
import { AdminFormModal } from "./AdminFormModal";
import { AdminTable } from "./AdminTable";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  Badge,
  Button,
  Field,
  Input,
  Select,
  Switch,
  Textarea,
} from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";

type ProjectInput = z.input<typeof projectSchema>;
type ProjectValues = z.output<typeof projectSchema>;

export function ProjectsManager({
  projects,
  imagesByProject,
}: {
  projects: Project[];
  imagesByProject: Record<string, ProjectImage[]>;
}) {
  const { run, loading } = useAdminAction();
  const { error: toastError } = useToast();
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [gallery, setGallery] = useState<ProjectImage[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const form = useForm<ProjectInput, unknown, ProjectValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      slug: "",
      summary: "",
      description: "",
      category: "",
      technologies: [],
      thumbnail_url: "",
      demo_url: "",
      repo_url: "",
      display_order: 0,
      is_featured: false,
      status: "draft",
    },
  });

  function openModal(project?: Project) {
    form.reset({
      id: project?.id,
      title: project?.title ?? "",
      slug: project?.slug ?? "",
      summary: project?.summary ?? "",
      description: project?.description ?? "",
      category: project?.category ?? "",
      technologies: project?.technologies ?? [],
      thumbnail_url: project?.thumbnail_url ?? "",
      demo_url: project?.demo_url ?? "",
      repo_url: project?.repo_url ?? "",
      display_order: project?.display_order ?? 0,
      is_featured: project?.is_featured ?? false,
      status: project?.status ?? "draft",
    });
    setGallery(project ? (imagesByProject[project.id] ?? []) : []);
    setEditing(project ?? null);
    setOpen(true);
  }

  async function onSubmit(values: ProjectValues) {
    const ok = await run(
      () => saveProject(values),
      editing ? "Project updated" : "Project created",
      () => setOpen(false),
    );
    if (ok) form.reset();
  }

  async function handleGalleryUpload(files: FileList | null) {
    if (!files?.length || !editing) return;
    setUploadingGallery(true);
    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        body.append("bucket", "project-images");
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const result = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !result.url) {
          throw new Error(result.error || "Gallery upload failed");
        }
        const saved = await addProjectImage({
          project_id: editing.id,
          image_url: result.url,
          display_order: gallery.length,
        });
        if (!saved.ok || !saved.data) {
          throw new Error(saved.ok ? "Image could not be saved" : saved.error);
        }
        setGallery((prev) => [
          ...prev,
          {
            id: saved.data,
            project_id: editing.id,
            image_url: result.url!,
            caption: null,
            display_order: prev.length,
            created_at: "",
          },
        ]);
      }
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      setUploadingGallery(false);
    }
  }

  async function removeGalleryImage(imageId: string) {
    const ok = await run(
      () => deleteProjectImage(imageId),
      "Gallery image removed",
      () => setGallery((prev) => prev.filter((img) => img.id !== imageId)),
    );
    if (ok) setGallery((prev) => prev.filter((img) => img.id !== imageId));
  }

  const filtered = projects.filter((project) =>
    statusFilter === "all" ? true : project.status === statusFilter,
  );
  const thumbnail = useWatch({ control: form.control, name: "thumbnail_url" });
  const isFeatured = useWatch({ control: form.control, name: "is_featured" });

  return (
    <>
      <AdminTable
        rows={filtered}
        keyFn={(row) => row.id}
        searchPlaceholder="Search projects…"
        filterFn={(row, query) =>
          `${row.title} ${row.category ?? ""} ${row.summary ?? ""} ${row.technologies.join(" ")}`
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
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
        }
        actions={
          <Button onClick={() => openModal()}>
            <Plus className="h-4 w-4" /> Add Project
          </Button>
        }
        emptyTitle="No projects yet"
        emptyDescription="Create your first project and publish it to showcase your work."
        columns={[
          {
            header: "Project",
            cell: (row) => (
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-[var(--bg-alt)]">
                  {row.thumbnail_url ? (
                    <Image
                      src={row.thumbnail_url}
                      alt=""
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid-pattern h-full w-full" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-ink">{row.title}</p>
                  <p className="font-mono text-[10px] text-subtle">/{row.slug}</p>
                </div>
              </div>
            ),
          },
          {
            header: "Category",
            cell: (row) => <span className="text-xs text-subtle">{row.category ?? "—"}</span>,
          },
          {
            header: "Stack",
            cell: (row) => (
              <span className="text-xs text-subtle">
                {row.technologies.slice(0, 3).join(", ") || "—"}
              </span>
            ),
          },
          {
            header: "Order",
            cell: (row) => <span className="font-mono text-xs text-subtle">{row.display_order}</span>,
          },
          {
            header: "Status",
            cell: (row) => (
              <div className="flex gap-1.5">
                <Badge variant={row.status === "published" ? "success" : "warning"}>
                  {row.status}
                </Badge>
                {row.is_featured && <Badge variant="violet">Featured</Badge>}
              </div>
            ),
          },
          {
            header: "Actions",
            cell: (row) => (
              <Button size="sm" variant="outline" onClick={() => openModal(row)}>
                Manage
              </Button>
            ),
          },
        ]}
      />

      <AdminFormModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit Project — ${editing.title}` : "Add Project"}
        onSubmit={form.handleSubmit(onSubmit)}
        loading={loading}
        wide
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project Name" required error={form.formState.errors.title?.message}>
            <Input
              {...form.register("title", {
                onChange: (event) => {
                  if (!editing) {
                    form.setValue("slug", slugify(event.target.value), {
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />
          </Field>
          <Field label="Slug" required error={form.formState.errors.slug?.message}>
            <Input {...form.register("slug")} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" error={form.formState.errors.category?.message}>
            <Input placeholder="Web App, Mobile, Branding…" {...form.register("category")} />
          </Field>
          <Field label="Display Order" error={form.formState.errors.display_order?.message}>
            <Input
              type="number"
              min={0}
              {...form.register("display_order", { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field
          label="Short Summary"
          hint="Shown on project cards"
          error={form.formState.errors.summary?.message}
        >
          <Textarea {...form.register("summary")} />
        </Field>

        <Field label="Full Description" error={form.formState.errors.description?.message}>
          <Textarea className="min-h-36" {...form.register("description")} />
        </Field>

        <Field
          label="Technologies"
          hint="Comma-separated, e.g. Next.js, TypeScript, Supabase"
        >
          <Input
            defaultValue={(editing?.technologies ?? []).join(", ")}
            key={editing?.id ?? "new-project"}
            onChange={(event) =>
              form.setValue(
                "technologies",
                event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              )
            }
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Demo URL" error={form.formState.errors.demo_url?.message}>
            <Input placeholder="https://…" {...form.register("demo_url")} />
          </Field>
          <Field label="GitHub Repository" error={form.formState.errors.repo_url?.message}>
            <Input placeholder="https://github.com/…" {...form.register("repo_url")} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-[240px_1fr]">
          <ImageUpload
            bucket="project-images"
            label="Thumbnail"
            hint="Max 8MB"
            value={thumbnail || null}
            onChange={(url) => form.setValue("thumbnail_url", url ?? "")}
          />
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-ink">Featured project</p>
                <p className="text-[11px] text-subtle">Highlight on the Home page</p>
              </div>
              <Switch
                checked={isFeatured}
                onChange={(checked) => form.setValue("is_featured", checked)}
                label="Featured"
              />
            </div>
            <Field label="Publication Status">
              <Select {...form.register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
            {editing && (
              <div className="rounded-xl border border-dashed border-token p-4">
                <p className="mb-2 text-xs font-semibold text-ink">Gallery images</p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-token px-3 py-2 text-xs text-subtle hover:border-[#9B5CFF]/50 hover:text-[#9B5CFF]">
                  <ImagePlus className="h-4 w-4" />
                  {uploadingGallery ? "Uploading…" : "Upload images"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploadingGallery}
                    onChange={(e) => void handleGalleryUpload(e.target.files)}
                  />
                </label>
                {gallery.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {gallery.map((img) => (
                      <div
                        key={img.id}
                        className="relative aspect-video overflow-hidden rounded-md bg-[var(--bg-alt)]"
                      >
                        <Image
                          src={img.image_url}
                          alt=""
                          fill
                          unoptimized
                          sizes="120px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => void removeGalleryImage(img.id)}
                          aria-label="Delete gallery image"
                          className="absolute right-1 top-1 rounded bg-black/70 p-1 text-white hover:bg-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </AdminFormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await run(
            () => deleteProject(deleteTarget.id),
            "Project deleted",
            () => setDeleteTarget(null),
          );
          if (ok) setDeleteTarget(null);
        }}
        loading={loading}
        description={`"${deleteTarget?.title ?? ""}" and its gallery images will be permanently deleted.`}
      />
    </>
  );
}
