"use client";

import { aboutSectionSchema } from "@/lib/validations";
import type { AboutSection } from "@/types";
import { deleteAboutSection, saveAboutSection } from "@/app/admin/actions";
import { ResourceManager } from "./ResourceManager";
import { Badge, Field, Input, Select, Switch, Textarea } from "@/components/ui/primitives";

const KIND_LABELS: Record<string, string> = {
  story: "My Story",
  interest: "Interests",
  vision: "Vision",
  goal: "Goals",
  education_note: "Education Note",
  custom: "Custom",
};

export function AboutManager({ sections }: { sections: AboutSection[] }) {
  return (
    <ResourceManager
      rows={sections}
      title="Section"
      addLabel="Add Section"
      searchPlaceholder="Search sections…"
      filterFn={(row, query) =>
        `${row.title} ${row.subtitle ?? ""} ${row.body}`.toLowerCase().includes(query)
      }
      schema={aboutSectionSchema}
      defaultValues={{
        title: "",
        subtitle: "",
        body: "",
        kind: "story",
        display_order: 0,
        is_active: true,
      }}
      toFormValues={(row) => ({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle ?? "",
        body: row.body,
        kind: row.kind,
        display_order: row.display_order,
        is_active: row.is_active,
      })}
      saveAction={saveAboutSection}
      deleteAction={deleteAboutSection}
      emptyTitle="No about sections yet"
      emptyDescription="Add your story, interests, vision and goals to populate the About page."
      columns={[
        {
          header: "Title",
          cell: (row) => (
            <div>
              <p className="font-medium text-ink">{row.title}</p>
              {row.subtitle && (
                <p className="text-xs text-subtle">{row.subtitle}</p>
              )}
            </div>
          ),
        },
        {
          header: "Type",
          cell: (row) => <Badge variant="violet">{KIND_LABELS[row.kind] ?? row.kind}</Badge>,
        },
        {
          header: "Order",
          cell: (row) => <span className="font-mono text-xs text-subtle">{row.display_order}</span>,
        },
        {
          header: "Active",
          cell: (row) => (
            <Badge variant={row.is_active ? "success" : "default"}>
              {row.is_active ? "Active" : "Hidden"}
            </Badge>
          ),
        },
      ]}
      renderFields={({ register, watch, setValue, errors }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={errors.title?.message}>
              <Input {...register("title")} />
            </Field>
            <Field label="Subtitle" error={errors.subtitle?.message}>
              <Input {...register("subtitle")} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Section Type">
              <Select {...register("kind")}>
                {Object.entries(KIND_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Display Order" error={errors.display_order?.message}>
              <Input
                type="number"
                min={0}
                {...register("display_order", { valueAsNumber: true })}
              />
            </Field>
          </div>
          <Field label="Body" required error={errors.body?.message}>
            <Textarea className="min-h-44" {...register("body")} />
          </Field>
          <div className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-ink">Active</p>
              <p className="text-[11px] text-subtle">Inactive sections are hidden publicly.</p>
            </div>
            <Switch
              checked={watch("is_active")}
              onChange={(checked) => setValue("is_active", checked)}
              label="Section active"
            />
          </div>
        </>
      )}
    />
  );
}
