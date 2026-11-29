# ARSHU DESIGNER — website setup

This repository contains the original Stitch HTML implementation and a static GitHub Pages build. The supplied design files remain preserved in `stitch_ui_design_website_implementation/`.

## Public website

- Home: `/`
- About: `/about/`
- Inspiration: `/inspiration/`
- Mood Board: `/mood-board/`
- Colour Board: `/colour-board/`
- Illustration: `/illustration/`
- Final Output: `/final-output/`
- Projects / Collection: `/projects/`
- Our Story: `/story/`
- Contact: `/contact/`
- Achievements & Exhibitions: `/achievements/`

The root-level `.html` files are also retained for compatibility. Clean route folders use the same Stitch page layouts.

## Admin

- Sign in: `/admin/`
- Dashboard: `/admin/dashboard/`
- Projects: `/admin/projects/`
- Inspiration: `/admin/inspiration/`
- Mood boards: `/admin/mood-board/`
- Colour palettes: `/admin/colour-board/`
- Illustrations: `/admin/illustration/`
- Final outputs: `/admin/final-output/`
- Private contact messages: `/admin/contact-messages/`
- Achievements: `/admin/achievements/`
- Gallery content workspace: `/admin/content.html`\n- Brand biography, story, contact and showreel settings: `/admin/settings/`

The existing Stitch admin dashboard, projects, messages, and mobile layouts are preserved. Admin routes require a Supabase session whose `app_metadata.role` is `admin`; user-editable `user_metadata` is not used for authorization.

## Supabase setup — still required

The project setup notes record that the new Mumbai Supabase project was not created because the free-project limit had been reached. This repository has **not** been connected to an unrelated existing Supabase project.

1. Create the intended new Supabase project in Mumbai (`ap-south-1`) when a project slot is available.
2. Run `supabase/migrations/202611290001_portfolio_cms.sql` in that project's SQL Editor.
3. Create the single administrator using email/password, then set that user's `app_metadata` to `{"role":"admin"}` using the Supabase dashboard/admin API.
4. Edit `admin/config.js` with the new project's URL and publishable/anon key. This is a static GitHub Pages site, so its browser configuration is stored in that file. Use only the publishable/anon key in browser code. Never commit a service-role or secret key.
5. Configure the Auth Site URL and redirect URLs for `https://fashionportfolio8-dot.github.io`.
6. Verify the database migration, admin sign-in, storage uploads, and public contact submission before opening the CMS to use.

Until this is completed, admin sign-in, uploads, CMS writes, published gallery loading, and contact message storage remain disabled. This is intentional: no credentials or unrelated database project have been assumed.

## Content integrity

No portfolio projects, awards, exhibitions, credentials, or personal contact details are prefilled. Demo content in gallery areas has been replaced with editorial empty states. The brand color palette is retained from the supplied design system. Publish only work and personal details supplied by the owner.

## Deployment

GitHub Pages is configured through `.github/workflows/pages.yml`. Each push to `main` triggers the static deployment workflow. Check the repository's **Actions** tab for the deployment result and **Settings → Pages** for the published URL.
