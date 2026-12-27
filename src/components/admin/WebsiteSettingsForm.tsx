"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { websiteSettingsSchema } from "@/lib/validations";
import type { z } from "zod";
import type { WebsiteSettings } from "@/types";
import { saveWebsiteSettings } from "@/app/admin/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  Button,
  Card,
  Field,
  Input,
  Switch,
  Textarea,
} from "@/components/ui/primitives";

type SettingsInput = z.input<typeof websiteSettingsSchema>;
type SettingsValues = z.output<typeof websiteSettingsSchema>;

export function WebsiteSettingsForm({ settings }: { settings: WebsiteSettings }) {
  const { run, loading } = useAdminAction();
  const form = useForm<SettingsInput, unknown, SettingsValues>({
    resolver: zodResolver(websiteSettingsSchema),
    defaultValues: {
      site_title: settings.site_title,
      site_description: settings.site_description ?? "",
      logo_url: settings.logo_url ?? "",
      favicon_url: settings.favicon_url ?? "",
      primary_color: settings.primary_color,
      accent_color: settings.accent_color,
      footer_text: settings.footer_text ?? "",
      navbar_visible: settings.navbar_visible,
      seo_title: settings.seo_title ?? "",
      seo_description: settings.seo_description ?? "",
      og_image_url: settings.og_image_url ?? "",
    },
  });

  const logoUrl = useWatch({ control: form.control, name: "logo_url" });
  const faviconUrl = useWatch({ control: form.control, name: "favicon_url" });
  const primaryColor = useWatch({ control: form.control, name: "primary_color" });
  const accentColor = useWatch({ control: form.control, name: "accent_color" });
  const navbarVisible = useWatch({ control: form.control, name: "navbar_visible" });

  async function onSubmit(values: SettingsValues) {
    await run(() => saveWebsiteSettings(values), "Website settings saved");
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Brand &amp; Identity
          </h2>
          <Field label="Site Title" required error={form.formState.errors.site_title?.message}>
            <Input {...form.register("site_title")} />
          </Field>
          <Field
            label="Site Description"
            error={form.formState.errors.site_description?.message}
          >
            <Textarea {...form.register("site_description")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUpload
              bucket="profile-images"
              label="Site Logo"
              hint="Optional · max 5MB"
              value={logoUrl || null}
              onChange={(url) => form.setValue("logo_url", url ?? "")}
              aspect="aspect-square"
            />
            <ImageUpload
              bucket="profile-images"
              label="Favicon"
              hint="Optional · max 5MB"
              value={faviconUrl || null}
              onChange={(url) => form.setValue("favicon_url", url ?? "")}
              aspect="aspect-square"
            />
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Theme &amp; Layout
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Primary Color"
              error={form.formState.errors.primary_color?.message}
            >
              <div className="flex gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => form.setValue("primary_color", e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-token bg-transparent"
                  aria-label="Pick primary color"
                />
                <Input {...form.register("primary_color")} />
              </div>
            </Field>
            <Field
              label="Accent Color"
              error={form.formState.errors.accent_color?.message}
            >
              <div className="flex gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => form.setValue("accent_color", e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-token bg-transparent"
                  aria-label="Pick accent color"
                />
                <Input {...form.register("accent_color")} />
              </div>
            </Field>
          </div>
          <Field label="Footer Text" error={form.formState.errors.footer_text?.message}>
            <Input {...form.register("footer_text")} />
          </Field>
          <div className="flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-ink">Show Navbar</p>
              <p className="text-[11px] text-subtle">Display the public navigation bar.</p>
            </div>
            <Switch
              checked={navbarVisible}
              onChange={(checked) => form.setValue("navbar_visible", checked)}
              label="Show navbar"
            />
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <h2 className="font-display text-base font-semibold text-ink">SEO</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="SEO Title" error={form.formState.errors.seo_title?.message}>
            <Input {...form.register("seo_title")} />
          </Field>
          <Field
            label="OG Image URL"
            error={form.formState.errors.og_image_url?.message}
          >
            <Input placeholder="https://…" {...form.register("og_image_url")} />
          </Field>
        </div>
        <Field
          label="SEO Description"
          error={form.formState.errors.seo_description?.message}
        >
          <Textarea {...form.register("seo_description")} />
        </Field>
        <div className="flex justify-end border-t border-token pt-5">
          <Button type="submit" size="lg" disabled={loading}>
            <Save className="h-4 w-4" /> {loading ? "Saving…" : "Save Settings"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
