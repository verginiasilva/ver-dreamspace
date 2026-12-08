-- ============================================================================
-- DreamSpace — Supabase Private Storage Bucket & RLS Policies
-- Execute este arquivo no SQL Editor do Supabase após o schema.sql.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dreamspace-private',
  'dreamspace-private',
  false,
  5242880, -- 5 MB por arquivo
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- Política: cada usuário só acessa arquivos dentro da pasta com seu próprio user_id
create policy "Usuário lê apenas seus próprios arquivos privados"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'dreamspace-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário envia apenas para sua própria pasta privada"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'dreamspace-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário atualiza apenas seus próprios arquivos privados"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'dreamspace-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário exclui apenas seus próprios arquivos privados"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'dreamspace-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
