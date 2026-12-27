"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { profileSchema } from "@/lib/validations";
import type { z } from "zod";
import type { Profile } from "@/types";
import { saveProfile } from "@/app/admin/actions";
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

type ProfileInput = z.input<typeof profileSchema>;
type ProfileValues = z.output<typeof profileSchema>;

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const { run, loading } = useAdminAction();
  const form = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? "Oka R",
      display_name: profile?.display_name ?? "Oka R",
      headline: profile?.headline ?? "I Build Digital Experiences",
      short_description: profile?.short_description ?? "",
      bio: profile?.bio ?? "",
      location: profile?.location ?? "",
      avatar_url: profile?.avatar_url ?? "",
      email_public: profile?.email_public ?? "",
      available_for_work: profile?.available_for_work ?? false,
    },
  });

  const avatar = useWatch({ control: form.control, name: "avatar_url" });
  const availableForWork = useWatch({
    control: form.control,
    name: "available_for_work",
  });

  async function onSubmit(values: ProfileValues) {
    await run(() => saveProfile(values), "Profile saved");
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card>
        <ImageUpload
          bucket="profile-images"
          label="Profile Photo / Visual"
          hint="JPG, PNG, WebP, AVIF · max 5MB"
          value={avatar || null}
          onChange={(url) => form.setValue("avatar_url", url ?? "")}
          aspect="aspect-square"
        />
        <div className="mt-5 flex items-center justify-between rounded-xl border border-token bg-[var(--bg-alt)] px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-ink">Available for work</p>
            <p className="text-[11px] text-subtle">Show availability on Home</p>
          </div>
          <Switch
            checked={availableForWork}
            onChange={(checked) => form.setValue("available_for_work", checked)}
            label="Available for work"
          />
        </div>
      </Card>

      <Card className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full Name" required error={form.formState.errors.full_name?.message}>
            <Input {...form.register("full_name")} />
          </Field>
          <Field label="Display Name" error={form.formState.errors.display_name?.message}>
            <Input placeholder="How your name appears in the hero" {...form.register("display_name")} />
          </Field>
        </div>

        <Field label="Headline" required error={form.formState.errors.headline?.message}>
          <Input {...form.register("headline")} />
        </Field>

        <Field
          label="Short Description"
          hint="Used in the Home hero"
          error={form.formState.errors.short_description?.message}
        >
          <Textarea {...form.register("short_description")} />
        </Field>

        <Field label="Bio" error={form.formState.errors.bio?.message}>
          <Textarea className="min-h-36" {...form.register("bio")} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location" error={form.formState.errors.location?.message}>
            <Input placeholder="City, Country" {...form.register("location")} />
          </Field>
          <Field
            label="Public Email"
            error={form.formState.errors.email_public?.message}
          >
            <Input type="email" placeholder="hello@example.com" {...form.register("email_public")} />
          </Field>
        </div>

        <div className="flex justify-end border-t border-token pt-5">
          <Button type="submit" size="lg" disabled={loading}>
            <Save className="h-4 w-4" /> {loading ? "Saving…" : "Save Profile"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
