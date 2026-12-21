-- ============================================================================
-- Sudonews — initial schema for Supabase (PostgreSQL)
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run
-- It is idempotent: safe to run more than once.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Settings (key/value store: site settings + AdSense configuration)
-- ----------------------------------------------------------------------------
create table if not exists public.settings (
  key        text primary key,
  value      text not null default '',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Profiles (newsroom team — one row per Supabase Auth user)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  name       text not null default '',
  bio        text not null default '',
  role       text not null default 'editor' check (role in ('admin', 'editor')),
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Auto-create a profile whenever a user is added in Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'name', ''), nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    'editor'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. Categories / sections
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text not null default '',
  color       text not null default '#1d4ed8',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Articles
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  title           text not null,
  dek             text not null default '',
  content         text not null default '',
  cover_image     text not null default '',
  cover_credit    text not null default '',
  category_id     uuid references public.categories(id) on delete set null,
  author_id       uuid references public.profiles(id) on delete set null,
  status          text not null default 'draft' check (status in ('draft', 'published', 'scheduled', 'archived')),
  is_featured     boolean not null default false,
  is_breaking     boolean not null default false,
  tags            text[] not null default '{}',
  seo_title       text not null default '',
  seo_description text not null default '',
  views           integer not null default 0,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists articles_status_published_idx on public.articles (status, published_at desc);
create index if not exists articles_category_idx on public.articles (category_id);
create index if not exists articles_author_idx on public.articles (author_id);
create index if not exists articles_views_idx on public.articles (views desc);
create index if not exists articles_tags_gin_idx on public.articles using gin (tags);
create index if not exists articles_featured_idx on public.articles (is_featured) where is_featured = true;
create index if not exists articles_breaking_idx on public.articles (is_breaking) where is_breaking = true;

-- Atomically bump the view counter from the article page (called via RPC).
create or replace function public.increment_article_views(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.articles set views = views + 1 where id = p_id;
$$;

grant execute on function public.increment_article_views(uuid) to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 5. Static pages (About, Privacy Policy, Cookie Policy, Terms, …)
-- ----------------------------------------------------------------------------
create table if not exists public.pages (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  title          text not null,
  content        text not null default '',
  show_in_footer boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. Media library (mirrors files in the `media` Storage bucket)
-- ----------------------------------------------------------------------------
create table if not exists public.media (
  id         uuid primary key default gen_random_uuid(),
  filename   text not null,
  path       text not null,
  url        text not null,
  mime       text not null default '',
  size       bigint not null default 0,
  alt        text not null default '',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. Comments (moderated)
-- ----------------------------------------------------------------------------
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  name       text not null,
  email      text not null default '',
  body       text not null,
  status     text not null default 'pending' check (status in ('pending', 'approved', 'spam')),
  created_at timestamptz not null default now()
);

create index if not exists comments_article_idx on public.comments (article_id, status);
create index if not exists comments_status_idx on public.comments (status, created_at desc);

-- ----------------------------------------------------------------------------
-- 8. Newsletter subscribers
-- ----------------------------------------------------------------------------
create table if not exists public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique,
  status     text not null default 'confirmed',
  source     text not null default 'site',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. Row Level Security
--    The Next.js server talks to Postgres with the service-role key, which
--    bypasses RLS. These policies only narrow what the anon/authenticated
--    keys could read, as a defence-in-depth safety net.
-- ----------------------------------------------------------------------------
alter table public.settings    enable row level security;
alter table public.profiles    enable row level security;
alter table public.categories  enable row level security;
alter table public.articles    enable row level security;
alter table public.pages       enable row level security;
alter table public.media       enable row level security;
alter table public.comments    enable row level security;
alter table public.subscribers enable row level security;

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings
  for select using (key not like '%secret%');

drop policy if exists "public read profiles" on public.profiles;
create policy "public read profiles" on public.profiles
  for select using (true);

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);

drop policy if exists "public read live articles" on public.articles;
create policy "public read live articles" on public.articles
  for select using (
    (status = 'published' or (status = 'scheduled' and published_at <= now()))
  );

drop policy if exists "public read pages" on public.pages;
create policy "public read pages" on public.pages
  for select using (true);

drop policy if exists "public read media" on public.media;
create policy "public read media" on public.media
  for select using (true);

drop policy if exists "public read approved comments" on public.comments;
create policy "public read approved comments" on public.comments
  for select using (status = 'approved');

-- No anon/authenticated policies on subscribers: only the service role can read/write them.

-- Table/function privileges for the API roles. New Supabase projects do not
-- always apply default privileges to tables created from the SQL editor, so
-- grant them explicitly. RLS above still narrows what anon/authenticated see.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all functions in schema public to service_role;
grant select on
  public.settings, public.profiles, public.categories, public.articles,
  public.pages, public.media, public.comments
  to anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant all on functions to service_role;

-- ----------------------------------------------------------------------------
-- 10. Storage bucket for image uploads (public read, admin writes via server)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read media bucket" on storage.objects;
create policy "public read media bucket" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "service role writes media bucket" on storage.objects;
create policy "service role writes media bucket" on storage.objects
  for all to service_role using (bucket_id = 'media') with check (bucket_id = 'media');
