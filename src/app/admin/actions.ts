"use server";

import { updateTag } from "next/cache";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { CACHE_TAGS } from "@/lib/supabase/tags";
import { logActivity } from "@/services/activities";
import { slugify } from "@/lib/utils";
import {
  aboutSectionSchema,
  certificateSchema,
  educationSchema,
  experienceSchema,
  messageStatusSchema,
  profileSchema,
  projectSchema,
  skillCategorySchema,
  skillSchema,
  socialLinkSchema,
  websiteSettingsSchema,
} from "@/lib/validations";
import type { CacheTag as TagType } from "@/lib/supabase/tags";
import type { ActionResult } from "@/types";

type AnySchema = z.ZodType<Record<string, unknown>>;

function refreshPublic(tags: readonly TagType[]) {
  for (const tag of tags) updateTag(tag);
  revalidatePath("/", "layout");
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    if (error.message.includes("duplicate key")) {
      return "A record with this unique value already exists.";
    }
    return error.message;
  }
  return fallback;
}

async function saveRecord<S extends AnySchema>({
  schema,
  table,
  input,
  tags,
  label,
  entityId,
  allowMultiple = false,
}: {
  schema: S;
  table: string;
  input: unknown;
  tags: readonly TagType[];
  label: string;
  entityId?: string;
  allowMultiple?: boolean;
}): Promise<ActionResult<string>> {
  const session = await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured" };

  const { id, ...payload } = parsed.data as Record<string, unknown> & {
    id?: string;
  };
  const recordId = entityId ?? id;
  const cleaned = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined),
  );

  try {
    let resultId = recordId;

    if (recordId) {
      const { error } = await supabase
        .from(table)
        .update(cleaned)
        .eq("id", recordId);
      if (error) return { ok: false, error: error.message };
    } else if (allowMultiple) {
      const { data, error } = await supabase
        .from(table)
        .insert(cleaned)
        .select("id")
        .single();
      if (error) return { ok: false, error: error.message };
      resultId = data?.id;
    } else {
      // Singleton table (profiles / website_settings)
      const { data: existing } = await supabase
        .from(table)
        .select("id")
        .limit(1)
        .maybeSingle();
      if (existing?.id) {
        const { error } = await supabase
          .from(table)
          .update(cleaned)
          .eq("id", existing.id);
        if (error) return { ok: false, error: error.message };
        resultId = existing.id;
      } else {
        const { data, error } = await supabase
          .from(table)
          .insert(cleaned)
          .select("id")
          .single();
        if (error) return { ok: false, error: error.message };
        resultId = data?.id;
      }
    }

    await logActivity(
      session,
      recordId ? `${label}:updated` : `${label}:created`,
      table,
      resultId,
      { name: cleaned.name ?? cleaned.title ?? cleaned.full_name ?? null },
    );
    refreshPublic(tags);
    return { ok: true, data: resultId ?? "" };
  } catch (error) {
    return { ok: false, error: errorMessage(error, "Could not save record") };
  }
}

async function deleteRecord({
  table,
  id,
  tags,
  label,
}: {
  table: string;
  id: string;
  tags: readonly TagType[];
  label: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, error: "Invalid record ID" };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured" };

  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(session, `${label}:deleted`, table, id);
  refreshPublic(tags);
  return { ok: true, data: undefined };
}

async function patchRecord({
  table,
  id,
  patch,
  tags,
  label,
}: {
  table: string;
  id: string;
  patch: Record<string, unknown>;
  tags: readonly TagType[];
  label: string;
}): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, error: "Invalid record ID" };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured" };

  const { error } = await supabase.from(table).update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(session, `${label}:updated`, table, id, patch);
  refreshPublic(tags);
  return { ok: true, data: undefined };
}

/* -------------------------------- Profile -------------------------------- */

export async function saveProfile(input: unknown) {
  return saveRecord({
    schema: profileSchema as unknown as AnySchema,
    table: "profiles",
    input,
    tags: [CACHE_TAGS.profile],
    label: "profile",
  });
}

/* --------------------------------- About --------------------------------- */

export async function saveAboutSection(input: unknown) {
  return saveRecord({
    schema: aboutSectionSchema as unknown as AnySchema,
    table: "about_sections",
    input,
    tags: [CACHE_TAGS.about],
    label: "about_section",
    allowMultiple: true,
  });
}

export async function deleteAboutSection(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "about_sections",
    id,
    tags: [CACHE_TAGS.about],
    label: "about_section",
  });
}

/* ------------------------------ Skill Categories ------------------------- */

export async function saveSkillCategory(
  input: unknown,
): Promise<ActionResult<string>> {
  const parsed = skillCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  return saveRecord({
    schema: skillCategorySchema as unknown as AnySchema,
    table: "skill_categories",
    input: {
      ...(typeof input === "object" && input !== null ? input : {}),
      slug: slugify(parsed.data.name),
    },
    tags: [CACHE_TAGS.skillCategories, CACHE_TAGS.skills],
    label: "skill_category",
    allowMultiple: true,
  });
}

export async function deleteSkillCategory(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "skill_categories",
    id,
    tags: [CACHE_TAGS.skillCategories, CACHE_TAGS.skills],
    label: "skill_category",
  });
}

/* -------------------------------- Skills --------------------------------- */

export async function saveSkill(input: unknown) {
  return saveRecord({
    schema: skillSchema as unknown as AnySchema,
    table: "skills",
    input,
    tags: [CACHE_TAGS.skills],
    label: "skill",
    allowMultiple: true,
  });
}

export async function deleteSkill(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "skills",
    id,
    tags: [CACHE_TAGS.skills],
    label: "skill",
  });
}

export async function toggleSkillActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  return patchRecord({
    table: "skills",
    id,
    patch: { is_active: isActive },
    tags: [CACHE_TAGS.skills],
    label: "skill",
  });
}

/* ------------------------------- Projects -------------------------------- */

export async function saveProject(input: unknown) {
  return saveRecord({
    schema: projectSchema as unknown as AnySchema,
    table: "projects",
    input,
    tags: [CACHE_TAGS.projects],
    label: "project",
    allowMultiple: true,
  });
}

export async function deleteProject(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "projects",
    id,
    tags: [CACHE_TAGS.projects],
    label: "project",
  });
}

export async function addProjectImage(input: {
  project_id: string;
  image_url: string;
  caption?: string | null;
  display_order?: number;
}): Promise<ActionResult<string>> {
  const session = await requireAdmin();
  const parsed = z
    .object({
      project_id: z.string().uuid(),
      image_url: z.string().min(1).max(2048),
      caption: z.string().trim().max(240).nullable().optional(),
      display_order: z.coerce.number().int().min(0).default(0),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid image data" };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured" };

  const { data, error } = await supabase
    .from("project_images")
    .insert(parsed.data)
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };

  await logActivity(session, "project_image:created", "project_images", data.id);
  refreshPublic([CACHE_TAGS.projects]);
  return { ok: true, data: data.id };
}

export async function deleteProjectImage(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "project_images",
    id,
    tags: [CACHE_TAGS.projects],
    label: "project_image",
  });
}

/* ------------------------------ Experiences ------------------------------ */

export async function saveExperience(input: unknown) {
  return saveRecord({
    schema: experienceSchema as unknown as AnySchema,
    table: "experiences",
    input,
    tags: [CACHE_TAGS.experiences],
    label: "experience",
    allowMultiple: true,
  });
}

export async function deleteExperience(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "experiences",
    id,
    tags: [CACHE_TAGS.experiences],
    label: "experience",
  });
}

/* ------------------------------- Education ------------------------------- */

export async function saveEducation(input: unknown) {
  return saveRecord({
    schema: educationSchema as unknown as AnySchema,
    table: "education",
    input,
    tags: [CACHE_TAGS.education],
    label: "education",
    allowMultiple: true,
  });
}

export async function deleteEducation(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "education",
    id,
    tags: [CACHE_TAGS.education],
    label: "education",
  });
}

/* ------------------------------ Certificates ----------------------------- */

export async function saveCertificate(input: unknown) {
  return saveRecord({
    schema: certificateSchema as unknown as AnySchema,
    table: "certificates",
    input,
    tags: [CACHE_TAGS.certificates],
    label: "certificate",
    allowMultiple: true,
  });
}

export async function deleteCertificate(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "certificates",
    id,
    tags: [CACHE_TAGS.certificates],
    label: "certificate",
  });
}

/* ----------------------------- Contact Settings -------------------------- */

export async function saveSocialLink(input: unknown) {
  return saveRecord({
    schema: socialLinkSchema as unknown as AnySchema,
    table: "social_links",
    input,
    tags: [CACHE_TAGS.socialLinks],
    label: "social_link",
    allowMultiple: true,
  });
}

export async function deleteSocialLink(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "social_links",
    id,
    tags: [CACHE_TAGS.socialLinks],
    label: "social_link",
  });
}

/* ----------------------------- Website Settings -------------------------- */

export async function saveWebsiteSettings(input: unknown) {
  return saveRecord({
    schema: websiteSettingsSchema as unknown as AnySchema,
    table: "website_settings",
    input,
    tags: [CACHE_TAGS.websiteSettings],
    label: "website_settings",
  });
}

/* ------------------------------- Messages -------------------------------- */

export async function updateMessageStatus(
  id: string,
  status: unknown,
): Promise<ActionResult> {
  const parsed = messageStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Invalid status" };
  const session = await requireAdmin();
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured" };

  const { error } = await supabase
    .from("contact_messages")
    .update({ status: parsed.data })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(session, "message:status", "contact_messages", id, {
    status: parsed.data,
  });
  refreshPublic([CACHE_TAGS.messages]);
  return { ok: true, data: undefined };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  return deleteRecord({
    table: "contact_messages",
    id,
    tags: [CACHE_TAGS.messages],
    label: "message",
  });
}

/* --------------------------------- Auth ---------------------------------- */

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
}
