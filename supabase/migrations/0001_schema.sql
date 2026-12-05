-- THE TREND ROOM: core schema. Run in Supabase SQL Editor.
create type user_role as enum ('super_admin','editor','author');
create type article_status as enum ('draft','scheduled','published');
create type article_format as enum ('breaking','campus_watch','trend_alert','exclusive','interview','weekly_recap','street_talk');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null, bio text, avatar_url text,
  role user_role not null default 'author', created_at timestamptz default now()
);
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text unique not null,
  parent_id uuid references categories on delete set null,
  show_in_nav boolean default true, sort_order int default 0
);
create table articles (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text unique not null, excerpt text, body text not null default '',
  featured_image_url text, image_alt text,
  category_id uuid references categories, author_id uuid references profiles,
  format article_format, status article_status not null default 'draft',
  published_at timestamptz, updated_at timestamptz default now(),
  is_breaking boolean default false, is_trending boolean default false,
  is_exclusive boolean default false, is_editors_pick boolean default false,
  is_sponsored boolean default false, is_featured_hero boolean default false,
  is_demo boolean default false, correction_note text,
  institution text, seo_title text, seo_description text,
  view_count bigint default 0
);
create index on articles (status, published_at desc);
create table tags (id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null);
create table article_tags (article_id uuid references articles on delete cascade, tag_id uuid references tags on delete cascade, primary key (article_id, tag_id));
create table media (id uuid primary key default gen_random_uuid(), path text not null, url text not null, kind text, alt text, uploaded_by uuid references profiles, created_at timestamptz default now());
create table comments (id uuid primary key default gen_random_uuid(), article_id uuid references articles on delete cascade, name text not null, body text not null, approved boolean default false, created_at timestamptz default now());
create table subscribers (id uuid primary key default gen_random_uuid(), email text unique not null, created_at timestamptz default now());
create table contact_messages (id uuid primary key default gen_random_uuid(), name text, email text, topic text, message text, created_at timestamptz default now());
create table site_settings (key text primary key, value jsonb not null);

-- helper: current user's role
create function public.current_role_is(variadic roles user_role[]) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = any(roles)) $$;

alter table profiles enable row level security;
alter table categories enable row level security;
alter table articles enable row level security;
alter table tags enable row level security;
alter table article_tags enable row level security;
alter table media enable row level security;
alter table comments enable row level security;
alter table subscribers enable row level security;
alter table contact_messages enable row level security;
alter table site_settings enable row level security;

-- public read
create policy "read published" on articles for select using (status = 'published' and (published_at is null or published_at <= now()));
create policy "staff read all" on articles for select using (current_role_is('super_admin','editor','author'));
create policy "read categories" on categories for select using (true);
create policy "read tags" on tags for select using (true);
create policy "read article_tags" on article_tags for select using (true);
create policy "read profiles" on profiles for select using (true);
create policy "read settings" on site_settings for select using (true);
create policy "read approved comments" on comments for select using (approved);

-- writes: authors manage their own drafts; editors and super admins manage everything
create policy "author insert" on articles for insert with check (current_role_is('super_admin','editor','author') and author_id = auth.uid());
create policy "author update own" on articles for update using (author_id = auth.uid() and status <> 'published');
create policy "editor all articles" on articles for all using (current_role_is('super_admin','editor')) with check (current_role_is('super_admin','editor'));
create policy "editor categories" on categories for all using (current_role_is('super_admin','editor')) with check (current_role_is('super_admin','editor'));
create policy "editor tags" on tags for all using (current_role_is('super_admin','editor')) with check (current_role_is('super_admin','editor'));
create policy "editor article_tags" on article_tags for all using (current_role_is('super_admin','editor','author')) with check (current_role_is('super_admin','editor','author'));
create policy "staff media" on media for all using (current_role_is('super_admin','editor','author')) with check (current_role_is('super_admin','editor','author'));
create policy "admin settings" on site_settings for all using (current_role_is('super_admin')) with check (current_role_is('super_admin'));
create policy "admin profiles" on profiles for all using (current_role_is('super_admin')) with check (current_role_is('super_admin'));
create policy "own profile update" on profiles for update using (id = auth.uid());
create policy "editor comments" on comments for all using (current_role_is('super_admin','editor')) with check (current_role_is('super_admin','editor'));
create policy "public comment submit" on comments for insert with check (approved = false);
create policy "admin subscribers" on subscribers for select using (current_role_is('super_admin','editor'));
create policy "admin messages" on contact_messages for select using (current_role_is('super_admin','editor'));
-- newsletter/contact inserts happen server-side with the service role key (validated in API routes).

-- storage bucket for uploads (public read, staff write)
insert into storage.buckets (id, name, public) values ('media','media',true) on conflict do nothing;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media staff write" on storage.objects for insert with check (bucket_id = 'media' and public.current_role_is('super_admin','editor','author'));
create policy "media staff delete" on storage.objects for delete using (bucket_id = 'media' and public.current_role_is('super_admin','editor'));

-- seed categories and default settings
insert into categories (name, slug, sort_order) values
 ('Entertainment','entertainment',1),('Campus','campus',2),('Trending','trending',3),
 ('Exclusive','exclusive',4),('Interviews','interviews',5),('Culture','culture',6);
insert into site_settings (key, value) values
 ('site', '{"name":"THE TREND ROOM","short":"TTR","tagline":"The Pulse of What''s Happening.","subtagline":"Informing Minds. Starting Conversations.","announcement":"","contact":{"email":"","phone":"","address":""},"social":{"instagram":"","tiktok":"","facebook":"","x":"","youtube":""}}');
