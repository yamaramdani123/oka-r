-- ============================================================================
-- Oka R Personal Branding — Minimal Seed
-- ONLY essential configuration. No fake skills, projects, experiences,
-- certificates, education, about sections, or messages are inserted.
-- ============================================================================

insert into public.skill_categories (name, slug, description, display_order, is_active)
values
  ('Programming Languages', 'programming-languages', 'Languages used to build software', 1, true),
  ('Frontend Development', 'frontend-development', 'Interfaces, frameworks and styling', 2, true),
  ('Backend Development', 'backend-development', 'APIs, servers and application logic', 3, true),
  ('Database', 'database', 'Relational, NoSQL and data tooling', 4, true),
  ('UI/UX Design', 'ui-ux-design', 'Design systems, prototyping and user experience', 5, true),
  ('Tools & Technologies', 'tools-technologies', 'Workflow, DevOps and supporting technologies', 6, true)
on conflict (slug) do nothing;

insert into public.website_settings (site_title, site_description, primary_color, accent_color, navbar_visible)
select 'OKA R', 'Personal Branding & Portfolio', '#6D3BCE', '#22D3EE', true
where not exists (select 1 from public.website_settings);
