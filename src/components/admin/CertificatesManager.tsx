"use client";

import Image from "next/image";
import { certificateSchema } from "@/lib/validations";
import type { Certificate } from "@/types";
import { deleteCertificate, saveCertificate } from "@/app/admin/actions";
import { ResourceManager } from "./ResourceManager";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  Badge,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export function CertificatesManager({
  certificates,
}: {
  certificates: Certificate[];
}) {
  return (
    <ResourceManager
      rows={certificates}
      title="Certificate"
      addLabel="Add Certificate"
      searchPlaceholder="Search certificates…"
      filterFn={(row, query) =>
        `${row.name} ${row.issuer} ${row.credential_id ?? ""}`
          .toLowerCase()
          .includes(query)
      }
      schema={certificateSchema}
      defaultValues={{
        name: "",
        issuer: "",
        issued_date: "",
        credential_id: "",
        verification_url: "",
        image_url: "",
        description: "",
        display_order: 0,
        status: "published",
      }}
      toFormValues={(row) => ({
        id: row.id,
        name: row.name,
        issuer: row.issuer,
        issued_date: row.issued_date ?? "",
        credential_id: row.credential_id ?? "",
        verification_url: row.verification_url ?? "",
        image_url: row.image_url ?? "",
        description: row.description ?? "",
        display_order: row.display_order,
        status: row.status,
      })}
      saveAction={saveCertificate}
      deleteAction={deleteCertificate}
      emptyTitle="No certificates yet"
      emptyDescription="Upload certificates with issuer, issue date and verification links."
      columns={[
        {
          header: "Certificate",
          cell: (row) => (
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-[var(--bg-alt)]">
                {row.image_url ? (
                  <Image
                    src={row.image_url}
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
                <p className="font-medium text-ink">{row.name}</p>
                <p className="text-xs text-[#9B5CFF]">{row.issuer}</p>
              </div>
            </div>
          ),
        },
        {
          header: "Issued",
          cell: (row) => (
            <span className="font-mono text-xs text-subtle">
              {formatDate(row.issued_date)}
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
        <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
          <ImageUpload
            bucket="certificates"
            label="Certificate Image"
            hint="Max 8MB"
            value={watch("image_url") || null}
            onChange={(url) => setValue("image_url", url ?? "")}
          />
          <div className="space-y-4">
            <Field label="Certificate Name" required error={errors.name?.message}>
              <Input {...register("name")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Issuer" required error={errors.issuer?.message}>
                <Input {...register("issuer")} />
              </Field>
              <Field label="Issue Date" error={errors.issued_date?.message}>
                <Input type="date" {...register("issued_date")} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Credential ID" error={errors.credential_id?.message}>
                <Input {...register("credential_id")} />
              </Field>
              <Field label="Display Order" error={errors.display_order?.message}>
                <Input
                  type="number"
                  min={0}
                  {...register("display_order", { valueAsNumber: true })}
                />
              </Field>
            </div>
            <Field
              label="Verification URL"
              error={errors.verification_url?.message}
            >
              <Input placeholder="https://…" {...register("verification_url")} />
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
          </div>
        </div>
      )}
    />
  );
}
