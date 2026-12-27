"use client";

import { educationSchema } from "@/lib/validations";
import type { Education } from "@/types";
import { deleteEducation, saveEducation } from "@/app/admin/actions";
import { ResourceManager } from "./ResourceManager";
import {
  Badge,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";

export function EducationManager({ education }: { education: Education[] }) {
  return (
    <ResourceManager
      rows={education}
      title="Education"
      addLabel="Add Education"
      searchPlaceholder="Search education…"
      filterFn={(row, query) =>
        `${row.institution} ${row.degree} ${row.field_of_study ?? ""}`
          .toLowerCase()
          .includes(query)
      }
      schema={educationSchema}
      defaultValues={{
        institution: "",
        degree: "",
        field_of_study: "",
        start_year: null,
        end_year: null,
        description: "",
        display_order: 0,
        status: "published",
      }}
      toFormValues={(row) => ({
        id: row.id,
        institution: row.institution,
        degree: row.degree,
        field_of_study: row.field_of_study ?? "",
        start_year: row.start_year,
        end_year: row.end_year,
        description: row.description ?? "",
        display_order: row.display_order,
        status: row.status,
      })}
      saveAction={saveEducation}
      deleteAction={deleteEducation}
      emptyTitle="No education yet"
      emptyDescription="Add your academic background to display on the Experience & Education page."
      columns={[
        {
          header: "Institution",
          cell: (row) => (
            <div>
              <p className="font-medium text-ink">{row.institution}</p>
              <p className="text-xs text-subtle">{row.degree}</p>
            </div>
          ),
        },
        {
          header: "Field",
          cell: (row) => <span className="text-xs text-subtle">{row.field_of_study ?? "—"}</span>,
        },
        {
          header: "Years",
          cell: (row) => (
            <span className="font-mono text-xs text-subtle">
              {row.start_year ?? "—"} – {row.end_year ?? "Present"}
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
      ]}
      renderFields={({ register, errors }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Institution" required error={errors.institution?.message}>
              <Input {...register("institution")} />
            </Field>
            <Field label="Degree / Jenjang" required error={errors.degree?.message}>
              <Input placeholder="B.Sc., S.Kom., Master…" {...register("degree")} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Field of Study" error={errors.field_of_study?.message}>
              <Input className="sm:col-span-2" {...register("field_of_study")} />
            </Field>
            <Field label="Start Year" error={errors.start_year?.message}>
              <Input type="number" min={1900} max={2100} {...register("start_year")} />
            </Field>
            <Field label="End Year" error={errors.end_year?.message}>
              <Input type="number" min={1900} max={2100} {...register("end_year")} />
            </Field>
          </div>
          <Field label="Display Order" error={errors.display_order?.message}>
            <Input type="number" min={0} {...register("display_order", { valueAsNumber: true })} />
          </Field>
          <Field label="Description" error={errors.description?.message}>
            <Textarea {...register("description")} />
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
