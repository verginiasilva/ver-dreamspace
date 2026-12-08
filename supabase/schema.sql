-- ============================================================================
-- DreamSpace — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Execute este arquivo no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- 1. Tabela de Perfis Públicos/Privados do Usuário
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Sonhadora',
  username text unique,
  avatar_path text,
  privacy_mode text not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Usuário vê apenas o próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuário insere apenas o próprio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Usuário atualiza apenas o próprio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Usuário exclui apenas o próprio perfil"
  on public.profiles for delete
  using (auth.uid() = id);

-- 2. Tabela Principal de Dados Sincronizados do DreamSpace
-- Armazena: diário, sentimentos, mural dos sonhos, lista de desejos, metas,
-- tarefas, compromissos, cápsulas do tempo, desenhos, quizzes, jogos,
-- recordes, pet virtual, moedas, conquistas, temas, preferências e sorteadores.
create table if not exists public.dreamspace_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.dreamspace_data enable row level security;

create policy "Usuário vê apenas os próprios dados"
  on public.dreamspace_data for select
  using (auth.uid() = user_id);

create policy "Usuário insere apenas os próprios dados"
  on public.dreamspace_data for insert
  with check (auth.uid() = user_id);

create policy "Usuário atualiza apenas os próprios dados"
  on public.dreamspace_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuário exclui apenas os próprios dados"
  on public.dreamspace_data for delete
  using (auth.uid() = user_id);

-- 3. Trigger para atualizar updated_at automaticamente
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists on_dreamspace_data_updated on public.dreamspace_data;
create trigger on_dreamspace_data_updated
  before update on public.dreamspace_data
  for each row execute function public.handle_updated_at();

-- 4. Trigger para criar perfil automaticamente ao cadastrar usuário
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Sonhadora'),
    nullif(new.raw_user_meta_data->>'username', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
