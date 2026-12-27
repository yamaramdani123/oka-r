"use client";

import Link from "next/link";
import { socialLinkSchema } from "@/lib/validations";
import type { SocialLink } from "@/types";
import { deleteSocialLink, saveSocialLink } from "@/app/admin/actions";
import { ResourceManager } from "./ResourceManager";
import { Badge, Field, Input, Switch } from "@/components/ui/primitives";

export function ContactSettingsManager({ links }: { links: SocialLink[] }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#9B5CFF]/25 bg-[#6D3BCE]/8 p-5 text-sm text-subtle">
        <p>
          <strong className="text-ink">Public email</strong> is managed in{" "}
          <Link href="/admin/profile" className="font-medium text-[#9B5CFF] underline">
            Profile Management
          </Link>
          . Add WhatsApp, GitHub, LinkedIn, Instagram and other channels below.
        </p>
      </div>

      <ResourceManager
        rows={links}
        title="Channel"
        addLabel="Add Channel"
        searchPlaceholder="Search channels…"
        filterFn={(row, query) =>
          `${row.platform} ${row.label ?? ""} ${row.url}`.toLowerCase().includes(query)
        }
        schema={socialLinkSchema}
        defaultValues={{
          platform: "",
          label: "",
          url: "",
          icon: "",
          is_active: true,
          display_order: 0,
        }}
        toFormValues={(row) => ({
          id: row.id,
          platform: row.platform,
          label: row.label ?? "",
          url: row.url,
          icon: row.icon ?? "",
          is_active: row.is_active,
          display_order: row.display_order,
        })}
        saveAction={saveSocialLink}
        deleteAction={deleteSocialLink}
        emptyTitle="No contact channels yet"
        emptyDescription="Add Email, WhatsApp, GitHub, LinkedIn, Instagram or any other link."
        columns={[
          {
            header: "Platform",
            cell: (row) => (
              <div>
                <p className="font-medium text-ink">{row.platform}</p>
                {row.label && <p className="text-xs text-subtle">{row.label}</p>}
              </div>
            ),
          },
          {
            header: "URL",
            cell: (row) => (
              <a
                href={row.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block max-w-xs truncate text-xs text-[#9B5CFF] hover:underline"
              >
                {row.url}
              </a>
            ),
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
              <Field label="Platform" required error={errors.platform?.message}>
                <Input placeholder="GitHub, LinkedIn, WhatsApp…" {...register("platform")} />
              </Field>
              <Field label="Display Label" error={errors.label?.message}>
                <Input placeholder="e.g. Follow on GitHub" {...register("label")} />
              </Field>
            </div>
            <Field label="URL" required error={errors.url?.message}>
              <Input placeholder="https://…" {...register("url")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Icon Key (optional)" error={errors.icon?.message}>
                <Input placeholder="github, linkedin…" {...register("icon")} />
              </Field>
              <Field label="Display Order" error={errors.display_order?.message}>
                <Input
                  type="number"
                  min={0}
                  {...register("display_order", { valueAsNumber: true })}
                />
              </Field>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-ink">Active</p>
                <p className="text-[11px] text-subtle">Show this channel on the Contact page.</p>
              </div>
              <Switch
                checked={watch("is_active")}
                onChange={(checked) => setValue("is_active", checked)}
                label="Channel active"
              />
            </div>
          </>
        )}
      />
    </div>
  );
}
