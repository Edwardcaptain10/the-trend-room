-- Authors may only create DRAFTS and may add tags. Editors and Super Admins publish.
drop policy if exists "author insert" on articles;
create policy "author insert" on articles for insert
  with check (current_role_is('super_admin','editor','author') and author_id = auth.uid() and (status = 'draft' or current_role_is('super_admin','editor')));
create policy "author tags insert" on tags for insert with check (current_role_is('super_admin','editor','author'));
create policy "author delete own draft" on articles for delete using (author_id = auth.uid() and status = 'draft');
-- Staff may see messages, subscribers handled in 0001. Allow editors to delete messages.
create policy "editor delete messages" on contact_messages for delete using (current_role_is('super_admin','editor'));
