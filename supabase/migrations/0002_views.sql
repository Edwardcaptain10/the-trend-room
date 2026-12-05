create or replace function public.increment_views(article_id uuid) returns void
language sql security definer set search_path = public as
$$ update articles set view_count = view_count + 1 where id = article_id and status = 'published' $$;
revoke all on function public.increment_views(uuid) from public, anon, authenticated;
