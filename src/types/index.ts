export type PublicationStatus = "draft" | "published";
export type MessageStatus = "unread" | "read" | "replied";
export type AdminRole = "owner" | "admin" | "editor";
export type AboutKind =
  | "story"
  | "interest"
  | "vision"
  | "goal"
  | "education_note"
  | "custom";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  display_name: string | null;
  headline: string;
  bio: string | null;
  short_description: string | null;
  location: string | null;
  avatar_url: string | null;
  email_public: string | null;
  available_for_work: boolean;
  created_at: string;
  updated_at: string;
}

export interface AboutSection {
  id: string;
  title: string;
  subtitle: string | null;
  body: string;
  kind: AboutKind;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  proficiency_level: string | null;
  icon_url: string | null;
  display_order: number;
  is_active: boolean;
  status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface SkillWithCategory extends Skill {
  category: SkillCategory | null;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  category: string | null;
  technologies: string[];
  thumbnail_url: string | null;
  demo_url: string | null;
  repo_url: string | null;
  display_order: number;
  is_featured: boolean;
  status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption: string | null;
  display_order: number;
  created_at: string;
}

export interface Experience {
  id: string;
  position: string;
  organization: string;
  description: string | null;
  employment_type: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  display_order: number;
  status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string | null;
  start_year: number | null;
  end_year: number | null;
  description: string | null;
  display_order: number;
  status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  issued_date: string | null;
  credential_id: string | null;
  verification_url: string | null;
  image_url: string | null;
  description: string | null;
  display_order: number;
  status: PublicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: MessageStatus;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  site_title: string;
  site_description: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  accent_color: string;
  footer_text: string | null;
  navbar_visible: boolean;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string | null;
  url: string;
  icon: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface AdminActivity {
  id: string;
  admin_id: string | null;
  admin_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type StorageBucket =
  | "profile-images"
  | "project-images"
  | "certificates"
  | "skill-icons";
