-- Byline-only authors: a profile that can appear as an article author but cannot log in.
alter table profiles drop constraint if exists profiles_id_fkey;
alter table profiles alter column id set default gen_random_uuid();
alter table profiles add column if not exists is_byline_only boolean not null default false;

insert into profiles (display_name, role, bio, is_byline_only)
select 'THE TREND ROOM', 'author', 'The newsroom of THE TREND ROOM.', true
where not exists (select 1 from profiles where display_name = 'THE TREND ROOM');
