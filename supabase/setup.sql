-- Einmal im Supabase SQL Editor ausführen.
-- Eine Tabelle für alle Daten: je Person ein Eintrag "plan" und ein Eintrag pro Tag ("d-2026-12-22").
create table if not exists public.entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  body jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Jede Person sieht und ändert nur ihre eigenen Einträge.
alter table public.entries enable row level security;

drop policy if exists "eigene lesen" on public.entries;
drop policy if exists "eigene anlegen" on public.entries;
drop policy if exists "eigene aendern" on public.entries;
drop policy if exists "eigene loeschen" on public.entries;

create policy "eigene lesen" on public.entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "eigene anlegen" on public.entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "eigene aendern" on public.entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eigene loeschen" on public.entries for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.entries to authenticated;
