-- ARSHU DESIGNER portfolio CMS
-- Run only in the NEW Mumbai Supabase project selected for this site.
create extension if not exists pgcrypto;
create or replace function public.is_site_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select coalesce((auth.jwt()->'app_metadata'->>'role') = 'admin', false) $$;

create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(), title text not null check(length(trim(title)) between 1 and 160),
 slug text unique, description text not null default '', category text, tags text[] not null default '{}',
 cover_image text, is_published boolean not null default false, sort_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.project_images (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
 image_url text not null, alt_text text not null default '', sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.inspiration_items (
 id uuid primary key default gen_random_uuid(), title text not null default '', notes text not null default '',
 category text, image_url text not null, is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.mood_boards (
 id uuid primary key default gen_random_uuid(), title text not null, description text not null default '',
 is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.mood_board_images (
 id uuid primary key default gen_random_uuid(), mood_board_id uuid not null references public.mood_boards(id) on delete cascade,
 image_url text not null, note text not null default '', sort_order int not null default 0
);
create table if not exists public.colour_palettes (
 id uuid primary key default gen_random_uuid(), name text not null, description text not null default '',
 is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.colour_swatches (
 id uuid primary key default gen_random_uuid(), palette_id uuid not null references public.colour_palettes(id) on delete cascade,
 name text not null, hex_value text not null check(hex_value ~ '^#[0-9A-Fa-f]{6}$'), sort_order int not null default 0
);
create table if not exists public.illustrations (
 id uuid primary key default gen_random_uuid(), title text not null default '', description text not null default '',
 category text, image_url text not null, is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.final_outputs (
 id uuid primary key default gen_random_uuid(), title text not null default '', description text not null default '',
 image_url text not null, project_id uuid references public.projects(id) on delete set null,
 is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.achievements (
 id uuid primary key default gen_random_uuid(), title text not null, kind text not null default 'achievement',
 event_date date, location text, description text not null default '', image_url text,
 is_published boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
 key text primary key, value jsonb not null default '{}'::jsonb, is_public boolean not null default false, updated_at timestamptz not null default now()
);
create table if not exists public.contact_messages (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 100),
 email text not null check(length(trim(email)) between 3 and 254), subject text not null default '',
 message text not null check(length(trim(message)) between 5 and 5000),
 is_read boolean not null default false, created_at timestamptz not null default now()
);

do $$ declare t text; begin
 foreach t in array array['projects','project_images','inspiration_items','mood_boards','mood_board_images','colour_palettes','colour_swatches','illustrations','final_outputs','achievements','site_settings','contact_messages'] loop
  execute format('alter table public.%I enable row level security',t);
 end loop;
end $$;

-- Public visitors see only published portfolio material.
create policy "public read published projects" on public.projects for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage projects" on public.projects for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read project images" on public.project_images for select to anon, authenticated using (exists(select 1 from public.projects p where p.id=project_id and (p.is_published or (select public.is_site_admin()))));
create policy "admin manage project images" on public.project_images for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read inspiration" on public.inspiration_items for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage inspiration" on public.inspiration_items for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read mood boards" on public.mood_boards for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage mood boards" on public.mood_boards for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read mood images" on public.mood_board_images for select to anon, authenticated using (exists(select 1 from public.mood_boards m where m.id=mood_board_id and (m.is_published or (select public.is_site_admin()))));
create policy "admin manage mood images" on public.mood_board_images for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read palettes" on public.colour_palettes for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage palettes" on public.colour_palettes for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read swatches" on public.colour_swatches for select to anon, authenticated using (exists(select 1 from public.colour_palettes p where p.id=palette_id and (p.is_published or (select public.is_site_admin()))));
create policy "admin manage swatches" on public.colour_swatches for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read illustrations" on public.illustrations for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage illustrations" on public.illustrations for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read final outputs" on public.final_outputs for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage final outputs" on public.final_outputs for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read achievements" on public.achievements for select to anon, authenticated using (is_published or (select public.is_site_admin()));
create policy "admin manage achievements" on public.achievements for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public read public settings" on public.site_settings for select to anon, authenticated using (is_public or (select public.is_site_admin()));
create policy "admin manage settings" on public.site_settings for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "public submit contact" on public.contact_messages for insert to anon, authenticated with check (length(trim(name)) between 1 and 100 and length(trim(email)) between 3 and 254 and length(trim(message)) between 5 and 5000);
create policy "admin read messages" on public.contact_messages for select to authenticated using ((select public.is_site_admin()));
create policy "admin update messages" on public.contact_messages for update to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin delete messages" on public.contact_messages for delete to authenticated using ((select public.is_site_admin()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-assets','portfolio-assets',true,10485760,array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml'])
on conflict(id) do nothing;
create policy "public view portfolio assets" on storage.objects for select to anon, authenticated using (bucket_id='portfolio-assets');
create policy "admin upload portfolio assets" on storage.objects for insert to authenticated with check (bucket_id='portfolio-assets' and (select public.is_site_admin()));
create policy "admin update portfolio assets" on storage.objects for update to authenticated using (bucket_id='portfolio-assets' and (select public.is_site_admin())) with check (bucket_id='portfolio-assets' and (select public.is_site_admin()));
create policy "admin delete portfolio assets" on storage.objects for delete to authenticated using (bucket_id='portfolio-assets' and (select public.is_site_admin()));

grant select on public.projects,public.project_images,public.inspiration_items,public.mood_boards,public.mood_board_images,public.colour_palettes,public.colour_swatches,public.illustrations,public.final_outputs,public.achievements,public.site_settings to anon,authenticated;
grant insert on public.contact_messages to anon,authenticated;
grant select,insert,update,delete on all tables in schema public to authenticated;
