import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createClient, createPublicClient } from "./server";
import { CACHE_TAGS } from "./tags";
import { getPublicUrl } from "@/lib/utils";
import type {
  AboutSection,
  AdminActivity,
  Certificate,
  ContactMessage,
  Education,
  Experience,
  Profile,
  Project,
  ProjectImage,
  Skill,
  SkillCategory,
  SkillWithCategory,
  SocialLink,
  WebsiteSettings,
} from "@/types";

const CACHE_PROFILE = { stale: 300, revalidate: 900, expire: 86400 } as const;

export const DEFAULT_SETTINGS: WebsiteSettings = {
  id: "default",
  site_title: "OKA R",
  site_description: "Personal Branding & Portfolio",
  logo_url: null,
  favicon_url: null,
  primary_color: "#6D3BCE",
  accent_color: "#22D3EE",
  footer_text: null,
  navbar_visible: true,
  seo_title: null,
  seo_description: null,
  og_image_url: null,
  created_at: "",
  updated_at: "",
};

/* -------------------------------------------------------------------------- */
/* Public cached reads — safe for static shell / PPR                          */
/* -------------------------------------------------------------------------- */

export async function getPublicProfile(): Promise<Profile | null> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.profile);

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return error || !data ? null : (data as Profile);
}

export async function getPublicAboutSections(): Promise<AboutSection[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.about);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("about_sections")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  return error || !data ? [] : (data as AboutSection[]);
}

export async function getPublicSkillCategories(): Promise<SkillCategory[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.skillCategories);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("skill_categories")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  return error || !data ? [] : (data as SkillCategory[]);
}

export async function getPublicSkills(): Promise<SkillWithCategory[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.skills);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("skills")
    .select("*, category:skill_categories(*)")
    .eq("status", "published")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) return [];
  return (data as Array<SkillWithCategory & { category: SkillCategory[] | null }>).map(
    (row) => ({
      ...row,
      category: Array.isArray(row.category) ? (row.category[0] ?? null) : row.category,
    }),
  );
}

export async function getPublicProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.projects);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return error || !data ? [] : (data as Project[]);
}

export async function getPublicProjectBySlug(
  slug: string,
): Promise<{ project: Project; images: ProjectImage[] } | null> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.projects);

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  const { data: images } = await supabase
    .from("project_images")
    .select("*")
    .eq("project_id", data.id)
    .order("display_order", { ascending: true });

  return {
    project: data as Project,
    images: (images ?? []) as ProjectImage[],
  };
}

export async function getPublicExperiences(): Promise<Experience[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.experiences);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("start_date", { ascending: false });

  return error || !data ? [] : (data as Experience[]);
}

export async function getPublicEducation(): Promise<Education[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.education);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("education")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("end_year", { ascending: false });

  return error || !data ? [] : (data as Education[]);
}

export async function getPublicCertificates(): Promise<Certificate[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.certificates);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("issued_date", { ascending: false });

  return error || !data ? [] : (data as Certificate[]);
}

export async function getPublicWebsiteSettings(): Promise<WebsiteSettings> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.websiteSettings);

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase
    .from("website_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  return error || !data
    ? DEFAULT_SETTINGS
    : ({ ...DEFAULT_SETTINGS, ...(data as WebsiteSettings) } as WebsiteSettings);
}

export async function getPublicSocialLinks(): Promise<SocialLink[]> {
  "use cache";
  cacheLife(CACHE_PROFILE);
  cacheTag(CACHE_TAGS.socialLinks);

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("platform", { ascending: true });

  return error || !data ? [] : (data as SocialLink[]);
}

/* -------------------------------------------------------------------------- */
/* Admin reads — request-time, JWT + RLS enforced                              */
/* -------------------------------------------------------------------------- */

async function getAdminClient() {
  return createClient();
}

export async function getAdminProfile(): Promise<Profile | null> {
  const supabase = await getAdminClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as Profile) ?? null;
}

export async function getAdminAboutSections(): Promise<AboutSection[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("about_sections")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });
  return (data as AboutSection[]) ?? [];
}

export async function getAdminSkillCategories(): Promise<SkillCategory[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("skill_categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  return (data as SkillCategory[]) ?? [];
}

export async function getAdminSkills(): Promise<Skill[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("skills")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  return (data as Skill[]) ?? [];
}

export async function getAdminProjects(): Promise<Project[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data as Project[]) ?? [];
}

export async function getAdminProjectImages(
  projectId: string,
): Promise<ProjectImage[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("project_images")
    .select("*")
    .eq("project_id", projectId)
    .order("display_order", { ascending: true });
  return (data as ProjectImage[]) ?? [];
}

export async function getAdminExperiences(): Promise<Experience[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data as Experience[]) ?? [];
}

export async function getAdminEducation(): Promise<Education[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("education")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data as Education[]) ?? [];
}

export async function getAdminCertificates(): Promise<Certificate[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("certificates")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data as Certificate[]) ?? [];
}

export async function getAdminMessages(): Promise<ContactMessage[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as ContactMessage[]) ?? [];
}

export async function getAdminWebsiteSettings(): Promise<WebsiteSettings> {
  const supabase = await getAdminClient();
  if (!supabase) return DEFAULT_SETTINGS;
  const { data } = await supabase
    .from("website_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  return data
    ? ({ ...DEFAULT_SETTINGS, ...(data as WebsiteSettings) } as WebsiteSettings)
    : DEFAULT_SETTINGS;
}

export async function getAdminSocialLinks(): Promise<SocialLink[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("social_links")
    .select("*")
    .order("display_order", { ascending: true })
    .order("platform", { ascending: true });
  return (data as SocialLink[]) ?? [];
}

export async function getAdminActivities(limit = 10): Promise<AdminActivity[]> {
  const supabase = await getAdminClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("admin_activities")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as AdminActivity[]) ?? [];
}

export async function getAdminDashboardStats() {
  const supabase = await getAdminClient();
  if (!supabase) {
    return {
      projects: 0,
      skills: 0,
      certificates: 0,
      messages: 0,
      unreadMessages: 0,
      publishedProjects: 0,
      publishedSkills: 0,
    };
  }

  const [projects, skills, certificates, messages, unread, publishedProjects, publishedSkills] =
    await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("skills").select("id", { count: "exact", head: true }),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase.from("contact_messages").select("id", { count: "exact", head: true }),
      supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("status", "unread"),
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("skills")
        .select("id", { count: "exact", head: true })
        .eq("status", "published")
        .eq("is_active", true),
    ]);

  return {
    projects: projects.count ?? 0,
    skills: skills.count ?? 0,
    certificates: certificates.count ?? 0,
    messages: messages.count ?? 0,
    unreadMessages: unread.count ?? 0,
    publishedProjects: publishedProjects.count ?? 0,
    publishedSkills: publishedSkills.count ?? 0,
  };
}

/** Resolve storage URLs for admin previews where image_url may store a path. */
export function resolveBucketUrl(
  bucket: "profile-images" | "project-images" | "certificates" | "skill-icons",
  url: string | null | undefined,
): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) return url;
  return getPublicUrl(bucket, url);
}
