import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === "" || v == null ? null : v));

const requiredText = (min: number, max: number) =>
  z.string().trim().min(min).max(max);

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .nullable()
  .transform((v) => (v === "" || v == null ? null : v))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL" },
  );

export const statusSchema = z.enum(["draft", "published"]);
export const activeSchema = z.boolean();

export const profileSchema = z.object({
  full_name: requiredText(1, 120),
  display_name: optionalText(120),
  headline: requiredText(1, 200),
  short_description: optionalText(500),
  bio: optionalText(5000),
  location: optionalText(160),
  avatar_url: optionalText(2048),
  email_public: z
    .union([z.literal(""), z.string().trim().email(), z.null()])
    .optional()
    .transform((v) => (v === "" || v == null ? null : v)),
  available_for_work: z.boolean().default(false),
});

export const aboutSectionSchema = z.object({
  id: z.string().uuid().optional(),
  title: requiredText(1, 160),
  subtitle: optionalText(240),
  body: requiredText(1, 8000),
  kind: z.enum([
    "story",
    "interest",
    "vision",
    "goal",
    "education_note",
    "custom",
  ]),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const skillCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: requiredText(1, 120),
  slug: z.string().trim().max(140).optional(),
  description: optionalText(500),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const skillSchema = z.object({
  id: z.string().uuid().optional(),
  name: requiredText(1, 120),
  category_id: z
    .string()
    .uuid()
    .optional()
    .nullable()
    .transform((v) => v || null),
  description: optionalText(1000),
  proficiency_level: optionalText(60),
  icon_url: optionalText(2048),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
  status: statusSchema.default("draft"),
});

export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: requiredText(1, 180),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  summary: optionalText(500),
  description: optionalText(10000),
  category: optionalText(120),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  thumbnail_url: optionalText(2048),
  demo_url: optionalUrl,
  repo_url: optionalUrl,
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_featured: z.boolean().default(false),
  status: statusSchema.default("draft"),
});

export const experienceSchema = z.object({
  id: z.string().uuid().optional(),
  position: requiredText(1, 160),
  organization: requiredText(1, 160),
  description: optionalText(5000),
  employment_type: optionalText(80),
  start_date: optionalText(20),
  end_date: optionalText(20),
  is_current: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  status: statusSchema.default("published"),
});

export const educationSchema = z.object({
  id: z.string().uuid().optional(),
  institution: requiredText(1, 180),
  degree: requiredText(1, 160),
  field_of_study: optionalText(160),
  start_year: z
    .preprocess(
      (v) => (v === "" || v == null ? null : Number(v)),
      z.number().int().min(1900).max(2100).nullable(),
    )
    .default(null),
  end_year: z
    .preprocess(
      (v) => (v === "" || v == null ? null : Number(v)),
      z.number().int().min(1900).max(2100).nullable(),
    )
    .default(null),
  description: optionalText(4000),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  status: statusSchema.default("published"),
});

export const certificateSchema = z.object({
  id: z.string().uuid().optional(),
  name: requiredText(1, 180),
  issuer: requiredText(1, 180),
  issued_date: optionalText(20),
  credential_id: optionalText(120),
  verification_url: optionalUrl,
  image_url: optionalText(2048),
  description: optionalText(2000),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  status: statusSchema.default("published"),
});

export const socialLinkSchema = z.object({
  id: z.string().uuid().optional(),
  platform: requiredText(1, 80),
  label: optionalText(120),
  url: z.string().trim().url("Must be a valid URL").max(2048),
  icon: optionalText(60),
  is_active: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const websiteSettingsSchema = z.object({
  site_title: requiredText(1, 120),
  site_description: optionalText(500),
  logo_url: optionalText(2048),
  favicon_url: optionalText(2048),
  primary_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Use a 6-digit hex color")
    .default("#6D3BCE"),
  accent_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Use a 6-digit hex color")
    .default("#22D3EE"),
  footer_text: optionalText(500),
  navbar_visible: z.boolean().default(true),
  seo_title: optionalText(160),
  seo_description: optionalText(320),
  og_image_url: optionalText(2048),
});

export const messageStatusSchema = z.enum(["unread", "read", "replied"]);

export const contactSchema = z.object({
  name: requiredText(2, 120),
  email: z.string().trim().email().max(254),
  subject: optionalText(180),
  message: requiredText(10, 5000),
  website: z.string().max(0).optional(), // honeypot
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});
