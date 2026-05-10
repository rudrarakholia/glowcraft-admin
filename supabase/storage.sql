-- GlowCraft Admin — Storage
-- Run AFTER functions.sql
-- Note: if this fails, create the bucket manually in Supabase Studio (Storage > New bucket > "soap-images", public)

insert into storage.buckets (id, name, public)
values ('soap-images', 'soap-images', true)
on conflict (id) do nothing;

create policy "public read soap images"
  on storage.objects for select
  to public
  using (bucket_id = 'soap-images');

create policy "anon upload soap images"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'soap-images');

create policy "anon update soap images"
  on storage.objects for update
  to anon
  using (bucket_id = 'soap-images');

create policy "anon delete soap images"
  on storage.objects for delete
  to anon
  using (bucket_id = 'soap-images');
