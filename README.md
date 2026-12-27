# Oka R — Personal Branding & Portfolio

A full-stack personal branding website and private content management system built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Motion for React**, **Supabase (Auth, PostgreSQL, Storage)**, **React Hook Form**, **Zod**, and **Lucide**.

Two clearly separated areas:

| Area | Routes | Access |
| --- | --- | --- |
| Public Website | `/`, `/about`, `/skills`, `/projects`, `/projects/[slug]`, `/experience`, `/certificates`, `/contact` | Public |
| Admin Panel | `/admin/login`, `/admin`, `/admin/profile`, `/admin/about`, `/admin/skills`, `/admin/projects`, `/admin/experience`, `/admin/education`, `/admin/certificates`, `/admin/contact`, `/admin/messages`, `/admin/settings` | Authorized admins only |

> **No dummy portfolio content.** Skills, projects, experience, education, certificates and about sections start empty. The seed SQL only inserts the six initial editable skill categories and one default website settings row. Everything displayed publicly comes from Supabase and can be managed in `/admin`.

---

## 1. Requirements

- Node.js 20+ (tested on Node 26)
- npm
- A Supabase project
- A Gmail account with an **App Password** (optional, for contact email notifications)
- A Vercel account (for deployment)

---

## 2. Local installation

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` (see section 3), then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

Useful scripts:

```bash
npm run lint        # ESLint
npx tsc --noEmit    # TypeScript typecheck
npm run build       # Production build
npm run start       # Serve production build
```

The website renders with elegant empty states when Supabase is not yet configured, so you can inspect the design before connecting a database.

---

## 3. Environment variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # SERVER ONLY — never expose to browser
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional extra allowlist (comma-separated admin emails)
ADMIN_EMAILS=

# Optional secure provisioning endpoint token
ADMIN_PROVISION_TOKEN=
```

- Generate `ADMIN_PROVISION_TOKEN` with `openssl rand -hex 32`.
- `SUPABASE_SERVICE_ROLE_KEY` is only used in server-side modules (`src/lib/supabase/admin.ts`) for admin provisioning. It is never bundled into client code.

---

## 4. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** and run, in order:
   - `supabase/migrations/0001_initial_schema.sql` — 14 tables, UUID PKs, FKs, constraints, indexes, `updated_at` triggers, RLS policies and admin helper functions.
   - `supabase/migrations/0002_storage.sql` — `profile-images`, `project-images`, `certificates`, `skill-icons` buckets and storage policies.
   - `supabase/seed.sql` — only the 6 editable initial skill categories and one default website settings row.
   - If upgrading an older database that had SMTP columns, also run `supabase/migrations/0003_remove_smtp_columns.sql`.
3. Go to **Project Settings → API** and copy URL, anon key and service role key into `.env.local`.
4. Go to **Authentication → Providers → Email** and confirm Email provider is enabled.
5. Disable public signups if desired: **Authentication → Providers → Email → Allow new users to sign up = Off** (admin creation uses the admin API, not public signup).

### Database tables

`admin_profiles`, `profiles`, `about_sections`, `skill_categories`, `skills`, `projects`, `project_images`, `experiences`, `education`, `certificates`, `contact_messages`, `website_settings`, `social_links`, `admin_activities`.

### Security model

- `@supabase/ssr` cookie sessions on the server.
- `getAdminSession()` verifies the JWT with `auth.getUser()` (never trusts `getSession()`), then requires an active row in `admin_profiles` with role `owner`, `admin` or `editor`, plus optional `ADMIN_EMAILS` allowlist.
- Every admin page, Server Action and admin API route calls `requireAdmin()` / `getAdminSession()` server-side.
- `src/proxy.ts` performs only an optimistic cookie check and sets security headers; it is **not** the authorization layer.
- RLS policies enforce public reads of published/active content only; all writes require `public.is_admin()` (a `SECURITY DEFINER` helper that avoids policy recursion).
- Storage buckets are publicly readable but only admins can upload, replace or delete objects. MIME types and file sizes are validated in the upload API and in bucket configuration.
- Contact form uses Zod validation, a honeypot field, and IP-based rate limiting (3 submissions / 10 minutes).

---

## 5. Creating the admin account

Public registration is intentionally disabled. Provision the first admin using either method:

### Option A — CLI script (recommended)

```bash
SUPABASE_URL=https://<project-ref>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
node scripts/create-admin.mjs admin@example.com 'StrongPassword123!' 'Oka R' owner
```

### Option B — Secure provisioning endpoint

```bash
curl -X POST https://<your-domain>/api/admin/provision \
  -H "Content-Type: application/json" \
  -H "x-provision-token: $ADMIN_PROVISION_TOKEN" \
  -d '{"email":"admin@example.com","password":"StrongPassword123!","full_name":"Oka R","role":"owner"}'
```

After provisioning, sign in at `/admin/login`. To add more admins, run the script again with a different email, or change roles in `public.admin_profiles` using the Supabase dashboard.

---

## 6. Managing content

All content is managed in `/admin` and automatically reflected on the public site via Next.js Cache Tags (`updateTag`) and `revalidatePath` — **no source code edits required**.

- **Dashboard** — real counts (projects, skills, certificates, messages), recent activities, latest messages.
- **Profile** — name, photo, headline, bio, location, public email, availability.
- **About** — story, interests, vision, goals and custom sections with order and active toggle.
- **Skills** — full CRUD for skills and categories; optional description, optional free-text proficiency label (no forced percentages), icon upload, display order, active toggle, Draft/Published, search and filters.
- **Projects** — CRUD, thumbnail, multiple gallery images, technologies, demo/repo links, slug, display order, featured flag, Draft/Published.
- **Experience & Education** — timeline and academic history CRUD.
- **Certificates** — image upload, issuer, date, credential ID, verification URL.
- **Contact Settings** — WhatsApp, GitHub, LinkedIn, Instagram and other channels. Public email is in Profile.
- **Website Settings** — logo, favicon, title, description, colors, navbar, footer, SEO metadata.
- **Messages** — view details, search, filter, mark Unread/Read/Replied, delete, see email delivery status.

### Publication rules

- Only `status = 'published'` **and** `is_active = true` skills appear publicly.
- Only `status = 'published'` projects, experiences, education and certificates appear publicly.
- Only `is_active = true` about sections, categories and social links appear publicly.

---

## 7. Contact form

`POST /api/contact`:

1. Validates input with Zod + honeypot + rate limit.
2. Saves the message to `contact_messages` via the anon client (RLS insert-only policy).
3. Returns feedback to the visitor.

Messages are visible in `/admin/messages` where admins can mark them as read or replied. No email/SMTP integration is used.

---

## 8. Caching & performance

- Server Components by default; Client Components only for interactive UI.
- Public reads use `'use cache'` with `cacheLife` and `cacheTag`.
- Admin mutations call `updateTag(...)` + `revalidatePath('/', 'layout')` for immediate read-your-own-writes sync.
- Lightweight CSS/motion 3D hero (no heavy WebGL dependency), lazy-loaded images, responsive design and reduced-motion support.
- `sitemap.ts` and `robots.ts` are generated dynamically (admin excluded).

---

## 9. Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Set all environment variables from `.env.local` in **Project Settings → Environment Variables** (Production + Preview). Set `NEXT_PUBLIC_SITE_URL` to your final domain, e.g. `https://okar.com`.
4. Deploy.
5. Run the admin provisioning script or provisioning endpoint against your production Supabase project.
6. Sign in at `https://<your-domain>/admin/login` and start adding real content.

### GitHub

```bash
git init
git add .
git commit -m "Build Oka R personal branding website"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

Do **not** commit `.env.local` (already ignored in `.gitignore`).
# oka-r
