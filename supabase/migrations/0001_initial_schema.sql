-- ============================================================================
-- Oka R Personal Branding — Initial PostgreSQL Schema
-- Run in Supabase SQL Editor (or `supabase db push`) before 0002_storage.sql
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared helpers
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- SECURITY DEFINER avoids RLS recursion when admin_profiles policies call it.
create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1 from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role in ('owner', 'admin', 'editor')
  );
end;
$$;

create or replace function public.is_super_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1 from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role in ('owner', 'admin')
  );
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_super_admin() from public;
grant execute on function public.is_admin() to authenticated, anon, service_role;
grant execute on function public.is_super_admin() to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 1. admin_profiles
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'editor' check (role in ('owner', 'admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. profiles (single public profile row)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default 'Oka R',
  display_name text,
  headline text not null default 'I Build Digital Experiences',
  bio text,
  short_description text,
  location text,
  avatar_url text,
  email_public text,
  available_for_work boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. about_sections
-- ----------------------------------------------------------------------------
create table if not exists public.about_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  subtitle text,
  body text not null check (char_length(trim(body)) > 0),
  kind text not null default 'story'
    check (kind in ('story', 'interest', 'vision', 'goal', 'education_note', 'custom')),
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index about_sections_order_idx on public.about_sections (display_order, created_at);
create trigger about_sections_updated_at
  before update on public.about_sections
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. skill_categories
-- ----------------------------------------------------------------------------
create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) > 0),
  slug text not null unique,
  description text,
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index skill_categories_order_idx on public.skill_categories (display_order, name);
create trigger skill_categories_updated_at
  before update on public.skill_categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. skills
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.skill_categories(id) on delete set null,
  name text not null check (char_length(trim(name)) > 0),
  description text,
  proficiency_level text, -- optional free-text label; NEVER auto-filled
  icon_url text,
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index skills_category_idx on public.skills (category_id);
create index skills_status_active_idx on public.skills (status, is_active, display_order);
create trigger skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  slug text not null unique,
  summary text,
  description text,
  category text,
  technologies text[] not null default '{}',
  thumbnail_url text,
  demo_url text,
  repo_url text,
  display_order integer not null default 0 check (display_order >= 0),
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_status_idx on public.projects (status, display_order, created_at);
create index projects_technologies_idx on public.projects using gin (technologies);
create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. project_images
-- ----------------------------------------------------------------------------
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  caption text,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index project_images_project_idx on public.project_images (project_id, display_order);

-- ----------------------------------------------------------------------------
-- 8. experiences
-- ----------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  position text not null check (char_length(trim(position)) > 0),
  organization text not null check (char_length(trim(organization)) > 0),
  description text,
  employment_type text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experiences_date_order check (
    start_date is null or end_date is null or end_date >= start_date
  )
);

create index experiences_status_idx on public.experiences (status, display_order);
create trigger experiences_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. education
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null check (char_length(trim(institution)) > 0),
  degree text not null check (char_length(trim(degree)) > 0),
  field_of_study text,
  start_year integer check (start_year between 1900 and 2100),
  end_year integer check (end_year between 1900 and 2100),
  description text,
  display_order integer not null default 0 check (display_order >= 0),
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_year_order check (
    start_year is null or end_year is null or end_year >= start_year
  )
);

create index education_status_idx on public.education (status, display_order);
create trigger education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. certificates
-- ----------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  issuer text not null check (char_length(trim(issuer)) > 0),
  issued_date date,
  credential_id text,
  verification_url text,
  image_url text,
  description text,
  display_order integer not null default 0 check (display_order >= 0),
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index certificates_status_idx on public.certificates (status, display_order);
create trigger certificates_updated_at
  before update on public.certificates
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. contact_messages
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  email text not null check (char_length(trim(email)) > 0),
  subject text,
  message text not null check (char_length(trim(message)) > 0),
  status text not null default 'unread' check (status in ('unread', 'read', 'replied')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contact_messages_status_idx on public.contact_messages (status, created_at desc);
create trigger contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 12. website_settings (singleton row)
-- ----------------------------------------------------------------------------
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  site_title text not null default 'OKA R',
  site_description text,
  logo_url text,
  favicon_url text,
  primary_color text not null default '#6D3BCE' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color text not null default '#22D3EE' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  footer_text text,
  navbar_visible boolean not null default true,
  seo_title text,
  seo_description text,
  og_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger website_settings_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 13. social_links
-- ----------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (char_length(trim(platform)) > 0),
  label text,
  url text not null check (char_length(trim(url)) > 0),
  icon text,
  is_active boolean not null default true,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index social_links_active_idx on public.social_links (is_active, display_order);
create trigger social_links_updated_at
  before update on public.social_links
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 14. admin_activities
-- ----------------------------------------------------------------------------
create table if not exists public.admin_activities (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  admin_email text,
  action text not null,
  entity_type text,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index admin_activities_created_idx on public.admin_activities (created_at desc);
create index admin_activities_entity_idx on public.admin_activities (entity_type, entity_id);

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table public.admin_profiles enable row level security;
alter table public.profiles enable row level security;
alter table public.about_sections enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.certificates enable row level security;
alter table public.contact_messages enable row level security;
alter table public.website_settings enable row level security;
alter table public.social_links enable row level security;
alter table public.admin_activities enable row level security;

-- admin_profiles: self read + admin read; writes only via service role (provisioning)
drop policy if exists "admin_profiles_self_select" on public.admin_profiles;
create policy "admin_profiles_self_select" on public.admin_profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- profiles
drop policy if exists "profiles_public_select" on public.profiles;
create policy "profiles_public_select" on public.profiles
  for select to anon, authenticated using (true);
drop policy if exists "profiles_admin_write" on public.profiles;
create policy "profiles_admin_write" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- about_sections
drop policy if exists "about_sections_public_select" on public.about_sections;
create policy "about_sections_public_select" on public.about_sections
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "about_sections_admin_write" on public.about_sections;
create policy "about_sections_admin_write" on public.about_sections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- skill_categories
drop policy if exists "skill_categories_public_select" on public.skill_categories;
create policy "skill_categories_public_select" on public.skill_categories
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "skill_categories_admin_write" on public.skill_categories;
create policy "skill_categories_admin_write" on public.skill_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- skills (only published & active visible publicly)
drop policy if exists "skills_public_select" on public.skills;
create policy "skills_public_select" on public.skills
  for select to anon, authenticated
  using ((status = 'published' and is_active) or public.is_admin());
drop policy if exists "skills_admin_write" on public.skills;
create policy "skills_admin_write" on public.skills
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- projects
drop policy if exists "projects_public_select" on public.projects;
create policy "projects_public_select" on public.projects
  for select to anon, authenticated using (status = 'published' or public.is_admin());
drop policy if exists "projects_admin_write" on public.projects;
create policy "projects_admin_write" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- project_images
drop policy if exists "project_images_public_select" on public.project_images;
create policy "project_images_public_select" on public.project_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and (p.status = 'published' or public.is_admin())
    )
  );
drop policy if exists "project_images_admin_write" on public.project_images;
create policy "project_images_admin_write" on public.project_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- experiences
drop policy if exists "experiences_public_select" on public.experiences;
create policy "experiences_public_select" on public.experiences
  for select to anon, authenticated using (status = 'published' or public.is_admin());
drop policy if exists "experiences_admin_write" on public.experiences;
create policy "experiences_admin_write" on public.experiences
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- education
drop policy if exists "education_public_select" on public.education;
create policy "education_public_select" on public.education
  for select to anon, authenticated using (status = 'published' or public.is_admin());
drop policy if exists "education_admin_write" on public.education;
create policy "education_admin_write" on public.education
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- certificates
drop policy if exists "certificates_public_select" on public.certificates;
create policy "certificates_public_select" on public.certificates
  for select to anon, authenticated using (status = 'published' or public.is_admin());
drop policy if exists "certificates_admin_write" on public.certificates;
create policy "certificates_admin_write" on public.certificates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- contact_messages: public can only INSERT; admin can read/update/delete
drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and char_length(trim(email)) between 3 and 254
    and char_length(trim(message)) between 10 and 5000
    and status = 'unread'
  );
drop policy if exists "contact_messages_admin_all" on public.contact_messages;
create policy "contact_messages_admin_all" on public.contact_messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- website_settings
drop policy if exists "website_settings_public_select" on public.website_settings;
create policy "website_settings_public_select" on public.website_settings
  for select to anon, authenticated using (true);
drop policy if exists "website_settings_admin_write" on public.website_settings;
create policy "website_settings_admin_write" on public.website_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- social_links
drop policy if exists "social_links_public_select" on public.social_links;
create policy "social_links_public_select" on public.social_links
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "social_links_admin_write" on public.social_links;
create policy "social_links_admin_write" on public.social_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- admin_activities
drop policy if exists "admin_activities_admin_select" on public.admin_activities;
create policy "admin_activities_admin_select" on public.admin_activities
  for select to authenticated using (public.is_admin());
drop policy if exists "admin_activities_admin_insert" on public.admin_activities;
create policy "admin_activities_admin_insert" on public.admin_activities
  for insert to authenticated with check (public.is_admin() and admin_id = auth.uid());

-- Explicit grants for PostgREST roles
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.about_sections, public.skill_categories,
  public.skills, public.projects, public.project_images, public.experiences,
  public.education, public.certificates, public.website_settings,
  public.social_links, public.admin_profiles, public.admin_activities to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant all on all tables in schema public to service_role;
