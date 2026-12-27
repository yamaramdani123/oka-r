"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  skillCategorySchema,
  skillSchema,
} from "@/lib/validations";
import type { z } from "zod";
import type { Skill, SkillCategory } from "@/types";
import {
  saveSkill,
  deleteSkill,
  toggleSkillActive,
  saveSkillCategory,
  deleteSkillCategory,
} from "@/app/admin/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { AdminFormModal } from "./AdminFormModal";
import { AdminTable } from "./AdminTable";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { ConfirmDialog } from "@/components/ui/Modal";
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

type SkillInput = z.input<typeof skillSchema>;
type SkillValues = z.output<typeof skillSchema>;
type CategoryInput = z.input<typeof skillCategorySchema>;
type CategoryValues = z.output<typeof skillCategorySchema>;

export function SkillsManager({
  skills,
  categories,
}: {
  skills: Skill[];
  categories: SkillCategory[];
}) {
  const { run, loading } = useAdminAction();
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [skillModal, setSkillModal] = useState<{ open: boolean; editing?: Skill }>({
    open: false,
  });
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    editing?: SkillCategory;
  }>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: "skill"; id: string; label: string }
    | { type: "category"; id: string; label: string }
    | null
  >(null);

  const categoryNameById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      if (categoryFilter !== "all" && skill.category_id !== categoryFilter)
        return false;
      if (statusFilter !== "all" && skill.status !== statusFilter) return false;
      return true;
    });
  }, [skills, categoryFilter, statusFilter]);

  const skillForm = useForm<SkillInput, unknown, SkillValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      name: "",
      category_id: null,
      description: "",
      proficiency_level: "",
      icon_url: "",
      display_order: 0,
      is_active: true,
      status: "draft",
    },
  });

  const categoryForm = useForm<CategoryInput, unknown, CategoryValues>({
    resolver: zodResolver(skillCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      display_order: 0,
      is_active: true,
    },
  });

  function openSkillModal(editing?: Skill) {
    skillForm.reset({
      id: editing?.id,
      name: editing?.name ?? "",
      category_id: editing?.category_id ?? null,
      description: editing?.description ?? "",
      proficiency_level: editing?.proficiency_level ?? "",
      icon_url: editing?.icon_url ?? "",
      display_order: editing?.display_order ?? 0,
      is_active: editing?.is_active ?? true,
      status: editing?.status ?? "draft",
    });
    setSkillModal({ open: true, editing });
  }

  function openCategoryModal(editing?: SkillCategory) {
    categoryForm.reset({
      id: editing?.id,
      name: editing?.name ?? "",
      description: editing?.description ?? "",
      display_order: editing?.display_order ?? 0,
      is_active: editing?.is_active ?? true,
    });
    setCategoryModal({ open: true, editing });
  }

  async function onSkillSubmit(values: SkillValues) {
    const ok = await run(
      () => saveSkill(values),
      skillModal.editing ? "Skill updated" : "Skill created",
      () => setSkillModal({ open: false }),
    );
    if (ok) skillForm.reset();
  }

  async function onCategorySubmit(values: CategoryValues) {
    const ok = await run(
      () => saveSkillCategory(values),
      categoryModal.editing ? "Category updated" : "Category created",
      () => setCategoryModal({ open: false }),
    );
    if (ok) categoryForm.reset();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const ok = await run(
      () =>
        deleteTarget.type === "skill"
          ? deleteSkill(deleteTarget.id)
          : deleteSkillCategory(deleteTarget.id),
      deleteTarget.type === "skill" ? "Skill deleted" : "Category deleted",
      () => setDeleteTarget(null),
    );
    if (ok) setDeleteTarget(null);
  }

  const skillIcon = useWatch({
    control: skillForm.control,
    name: "icon_url",
  });
  const skillActive = useWatch({
    control: skillForm.control,
    name: "is_active",
  });
  const categoryActive = useWatch({
    control: categoryForm.control,
    name: "is_active",
  });
  const categoryName = useWatch({
    control: categoryForm.control,
    name: "name",
  });

  return (
    <div className="space-y-7">
      {/* Categories */}
      <section className="rounded-2xl border border-token bg-surface-solid p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Skill Categories
            </h2>
            <p className="text-xs text-subtle">
              Organize skills into groups. Initial categories are editable or removable.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => openCategoryModal()}>
            <Plus className="h-3.5 w-3.5" /> Add Category
          </Button>
        </div>

        {categories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center gap-2 rounded-lg border border-token bg-[var(--bg-alt)] px-3 py-1.5 text-xs"
              >
                <span className="font-medium text-ink">{category.name}</span>
                <span className="font-mono text-[10px] text-subtle">
                  {category.display_order}
                </span>
                {!category.is_active && <Badge>Inactive</Badge>}
                <button
                  type="button"
                  onClick={() => openCategoryModal(category)}
                  aria-label={`Edit ${category.name}`}
                  className="text-subtle hover:text-[#9B5CFF]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      type: "category",
                      id: category.id,
                      label: category.name,
                    })
                  }
                  aria-label={`Delete ${category.name}`}
                  className="text-subtle hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-subtle">
            No categories yet. Add one to start grouping your skills.
          </p>
        )}
      </section>

      {/* Skills Table */}
      <AdminTable
        rows={filteredSkills}
        keyFn={(row) => row.id}
        searchPlaceholder="Search skills…"
        filterFn={(row, query) =>
          `${row.name} ${row.description ?? ""} ${row.proficiency_level ?? ""} ${categoryNameById.get(row.category_id ?? "") ?? ""}`
            .toLowerCase()
            .includes(query)
        }
        filters={
          <>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 w-auto min-w-[170px] py-0"
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
              <option value="uncategorized">Uncategorized</option>
            </Select>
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
          </>
        }
        actions={
          <Button size="md" onClick={() => openSkillModal()}>
            <Plus className="h-4 w-4" /> Add Skill
          </Button>
        }
        emptyTitle="No skills yet"
        emptyDescription="Add a skill and set it to Published to display it on the public Skills page."
        columns={[
          {
            header: "Skill",
            cell: (row) => (
              <div className="flex items-center gap-3">
                {row.icon_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={row.icon_url}
                    alt=""
                    className="h-8 w-8 rounded-md border border-token object-contain p-0.5"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#6D3BCE]/12 text-[#9B5CFF]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                )}
                <div>
                  <p className="font-medium text-ink">{row.name}</p>
                  {row.description && (
                    <p className="max-w-xs truncate text-xs text-subtle">
                      {row.description}
                    </p>
                  )}
                </div>
              </div>
            ),
          },
          {
            header: "Category",
            cell: (row) => (
              <span className="text-xs text-subtle">
                {categoryNameById.get(row.category_id ?? "") ?? "—"}
              </span>
            ),
          },
          {
            header: "Level",
            cell: (row) => (
              <span className="text-xs text-subtle">
                {row.proficiency_level ?? "—"}
              </span>
            ),
          },
          {
            header: "Order",
            cell: (row) => (
              <span className="font-mono text-xs text-subtle">
                {row.display_order}
              </span>
            ),
          },
          {
            header: "Status",
            cell: (row) => (
              <Badge variant={row.status === "published" ? "success" : "warning"}>
                {row.status}
              </Badge>
            ),
          },
          {
            header: "Active",
            cell: (row) => (
              <Switch
                checked={row.is_active}
                label={`Toggle ${row.name}`}
                onChange={(checked) =>
                  void run(() => toggleSkillActive(row.id, checked), "Skill visibility updated")
                }
              />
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
                  aria-label={`Edit ${row.name}`}
                  onClick={() => openSkillModal(row)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${row.name}`}
                  className="hover:text-rose-400"
                  onClick={() =>
                    setDeleteTarget({ type: "skill", id: row.id, label: row.name })
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />

      {/* Skill Add/Edit */}
      <AdminFormModal
        open={skillModal.open}
        onClose={() => setSkillModal({ open: false })}
        title={skillModal.editing ? "Edit Skill" : "Add Skill"}
        description="All fields except name are optional. No percentage or level is required."
        onSubmit={skillForm.handleSubmit(onSkillSubmit)}
        loading={loading}
        wide
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Skill Name"
            required
            error={skillForm.formState.errors.name?.message}
          >
            <Input placeholder="e.g. TypeScript" {...skillForm.register("name")} />
          </Field>
          <Field label="Category">
            <Select {...skillForm.register("category_id")}>
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Proficiency Level (optional)"
            hint="Free text label such as Comfortable, Proficient — never auto-filled."
            error={skillForm.formState.errors.proficiency_level?.message}
          >
            <Input
              placeholder="Optional label"
              {...skillForm.register("proficiency_level")}
            />
          </Field>
          <Field
            label="Display Order"
            error={skillForm.formState.errors.display_order?.message}
          >
            <Input
              type="number"
              min={0}
              {...skillForm.register("display_order", { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field
          label="Description (optional)"
          error={skillForm.formState.errors.description?.message}
        >
          <Textarea
            placeholder="How you use this skill…"
            {...skillForm.register("description")}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <ImageUpload
            bucket="skill-icons"
            label="Skill Icon / Logo (optional)"
            hint="PNG, SVG, WebP · max 2MB"
            value={skillIcon || null}
            onChange={(url) => skillForm.setValue("icon_url", url ?? "")}
            aspect="aspect-square"
          />
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-ink">Active Status</p>
                <p className="text-[11px] text-subtle">
                  Inactive skills never appear publicly.
                </p>
              </div>
              <Switch
                checked={skillActive}
                onChange={(checked) => skillForm.setValue("is_active", checked)}
                label="Active status"
              />
            </div>
            <Field label="Publication Status">
              <Select {...skillForm.register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
          </div>
        </div>
      </AdminFormModal>

      {/* Category Add/Edit */}
      <AdminFormModal
        open={categoryModal.open}
        onClose={() => setCategoryModal({ open: false })}
        title={categoryModal.editing ? "Edit Category" : "Add Category"}
        onSubmit={categoryForm.handleSubmit(onCategorySubmit)}
        loading={loading}
      >
        <Field
          label="Category Name"
          required
          error={categoryForm.formState.errors.name?.message}
        >
          <Input placeholder="e.g. Cloud & DevOps" {...categoryForm.register("name")} />
        </Field>
        <Field label="Description" error={categoryForm.formState.errors.description?.message}>
          <Textarea {...categoryForm.register("description")} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Display Order"
            error={categoryForm.formState.errors.display_order?.message}
          >
            <Input
              type="number"
              min={0}
              {...categoryForm.register("display_order", { valueAsNumber: true })}
            />
          </Field>
          <div className="flex items-end justify-between pb-2">
            <span className="text-xs font-medium text-ink">Active</span>
            <Switch
              checked={categoryActive}
              onChange={(checked) => categoryForm.setValue("is_active", checked)}
              label="Category active"
            />
          </div>
        </div>
        <p className="font-mono text-[10px] text-subtle">
          Slug: {slugify(categoryName || "category-name")}
        </p>
      </AdminFormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={loading}
        title={`Delete ${deleteTarget?.type === "skill" ? "skill" : "category"}?`}
        description={`"${deleteTarget?.label ?? ""}" will be permanently removed. Skills in a deleted category become uncategorized.`}
      />
    </div>
  );
}
