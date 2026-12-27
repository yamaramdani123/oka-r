"use client";

import { experienceSchema } from "@/lib/validations";
import type { Experience } from "@/types";
import { deleteExperience, saveExperience } from "@/app/admin/actions";
import { ResourceManager } from "./ResourceManager";
import {
  Badge,
  Field,
  Input,
  Select,
  Switch,
  Textarea,
} from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export function ExperienceManager({ experiences }: { experiences: Experience[] }) {
  return (
    <ResourceManager
      rows={experiences}
      title="Experience"
      addLabel="Add Experience"
      searchPlaceholder="Search experience…"
      filterFn={(row, query) =>
        `${row.position} ${row.organization} ${row.description ?? ""}`
          .toLowerCase()
          .includes(query)
      }
      schema={experienceSchema}
      defaultValues={{
        position: "",
        organization: "",
        description: "",
        employment_type: "",
        start_date: "",
        end_date: "",
        is_current: false,
        display_order: 0,
        status: "published",
      }}
      toFormValues={(row) => ({
        id: row.id,
        position: row.position,
        organization: row.organization,
        description: row.description ?? "",
        employment_type: row.employment_type ?? "",
        start_date: row.start_date ?? "",
        end_date: row.end_date ?? "",
        is_current: row.is_current,
        display_order: row.display_order,
        status: row.status,
      })}
      saveAction={saveExperience}
      deleteAction={deleteExperience}
      emptyTitle="No experience yet"
      emptyDescription="Add work history, project experience or activities to build your timeline."
      columns={[
        {
          header: "Position",
          cell: (row) => (
            <div>
              <p className="font-medium text-ink">{row.position}</p>
              <p className="text-xs text-[#9B5CFF]">{row.organization}</p>
            </div>
          ),
        },
        {
          header: "Period",
          cell: (row) => (
            <span className="font-mono text-xs text-subtle">
              {formatDate(row.start_date, { year: "numeric", month: "short" })} —{" "}
              {row.is_current ? "Present" : formatDate(row.end_date, { year: "numeric", month: "short" })}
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
            <Badge variant={row.status === "published" ? "success" : "warning"}>
              {row.status}
            </Badge>
          ),
        },
      ]}
      renderFields={({ register, watch, setValue, errors }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Position" required error={errors.position?.message}>
              <Input {...register("position")} />
            </Field>
            <Field label="Organization" required error={errors.organization?.message}>
              <Input {...register("organization")} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Employment Type" error={errors.employment_type?.message}>
              <Input placeholder="Full-time, Freelance…" {...register("employment_type")} />
            </Field>
            <Field label="Display Order" error={errors.display_order?.message}>
              <Input
                type="number"
                min={0}
                {...register("display_order", { valueAsNumber: true })}
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Start Date" error={errors.start_date?.message}>
              <Input type="date" {...register("start_date")} />
            </Field>
            <Field label="End Date" error={errors.end_date?.message}>
              <Input type="date" disabled={watch("is_current")} {...register("end_date")} />
            </Field>
            <div className="flex items-end justify-between pb-2">
              <span className="text-xs font-medium text-ink">Current role</span>
              <Switch
                checked={watch("is_current")}
                onChange={(checked) => {
                  setValue("is_current", checked);
                  if (checked) setValue("end_date", "");
                }}
                label="Current role"
              />
            </div>
          </div>
          <Field label="Description" error={errors.description?.message}>
            <Textarea className="min-h-36" {...register("description")} />
          </Field>
          <Field label="Publication Status">
            <Select {...register("status")}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
          </Field>
        </>
      )}
    />
  );
}
