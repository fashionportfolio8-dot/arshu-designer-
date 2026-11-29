# ARSHU DESIGNER — setup notes

The public HTML pages are the supplied Stitch implementation. The original source files remain under `stitch_ui_design_website_implementation/`. The root-level pages are published copies; the four admin screens are copied from the supplied admin Stitch HTML.

## Current deployment
- GitHub Pages workflow: `.github/workflows/pages.yml`
- Public routes: `/index.html`, `/about.html`, `/inspiration.html`, `/mood-board.html`, `/colour-board.html`, `/illustration.html`, `/final-output.html`, `/projects.html`, `/our-story.html`, `/contact.html`, `/achievements.html`
- Admin UI files: `/admin/dashboard.html`, `/admin/mobile.html`, `/admin/projects.html`, `/admin/messages.html`

## Supabase setup (pending new Mumbai project)
The owner previously selected a new free Supabase project in Mumbai (`ap-south-1`). Creation was blocked by the two-active-project limit. Do not connect this site to the unrelated existing projects without the owner's explicit approval.

1. Create the new Supabase project in Mumbai when a free project slot is available.
2. Run `supabase/migrations/202611290001_portfolio_cms.sql` in that project's SQL Editor.
3. In Authentication, create exactly one administrator using email/password. Then set that user's **app_metadata** to `{"role":"admin"}` using the Supabase dashboard/admin API. Never use user-editable user_metadata for authorization.
4. Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_PUBLISHABLE_KEY` in `admin/supabase.js` with the project's URL and publishable key. The publishable key is intended for browser use; never put a service-role/secret key in this repository.
5. Add the same values to the public site's client config when connecting gallery/contact forms.
6. Configure the Auth Site URL and redirect URLs for the GitHub Pages domain.

## Security
- Admin pages require a valid Supabase session and `app_metadata.role = admin`.
- RLS restricts portfolio writes and private messages to that admin.
- Public visitors can read published content and submit contact messages only.
- Portfolio images are public; writes are admin-only.
- No real admin user, password, project URL, or key is stored in Git.

## Important
The Supabase project is not yet connected, so sign-in, CMS writes, uploads, and message storage remain disabled until the new project exists and is configured. Do not publish fabricated portfolio content.
