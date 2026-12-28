-- Privater Speicher für eigene Unterlagen. Jede Person sieht nur den eigenen Ordner.
insert into storage.buckets (id, name, public)
values ('material', 'material', false)
on conflict (id) do nothing;

create policy "material lesen" on storage.objects for select to authenticated
  using (bucket_id = 'material' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "material hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'material' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "material ändern" on storage.objects for update to authenticated
  using (bucket_id = 'material' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "material löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'material' and (storage.foldername(name))[1] = auth.uid()::text);
