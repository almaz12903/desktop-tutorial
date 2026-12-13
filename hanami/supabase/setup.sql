-- =====================================================================
--  Hanami: таблица профилей игроков для Supabase
--  Вставьте ВЕСЬ этот текст в Supabase -> SQL Editor -> New query -> Run.
--  Скрипт можно запускать повторно: он ничего не сломает.
-- =====================================================================

-- 1. Таблица профилей: одна строка на каждый аккаунт
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  nickname     text not null default 'Игрок' check (char_length(nickname) between 1 and 14),
  look         jsonb not null default '{}'::jsonb,          -- внешность персонажа (скин)
  bio          text not null default '' check (char_length(bio) <= 300),   -- биография
  achievements jsonb not null default '[]'::jsonb,          -- ачивки (сделаем позже)
  stats        jsonb not null default '{"games":0,"wins":0,"best":0,"amaterasu":0}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- 2. Защита (RLS): каждый может смотреть профили, но менять только свой
alter table public.profiles enable row level security;

drop policy if exists "Профили видны всем" on public.profiles;
create policy "Профили видны всем" on public.profiles
  for select using (true);

drop policy if exists "Можно создать только свой профиль" on public.profiles;
create policy "Можно создать только свой профиль" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Можно менять только свой профиль" on public.profiles;
create policy "Можно менять только свой профиль" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Игрок может менять ник, внешность, биографию и статистику, но не ачивки
revoke insert, update, delete on public.profiles from anon;
revoke update on public.profiles from authenticated;
grant update (nickname, look, bio, stats, updated_at) on public.profiles to authenticated;

-- 3. Профиль создаётся сам при регистрации
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, coalesce(nullif(left(new.raw_user_meta_data ->> 'nickname', 14), ''), 'Игрок'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Время последнего изменения обновляется само
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();
