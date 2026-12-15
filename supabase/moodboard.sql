-- Schéma du moodboard sur database.stroka.cloud (Supabase auto-hébergé).
--
-- La base est partagée avec d'autres projets : tout ce que ce projet crée porte le
-- préfixe `moodboard_` (table, fonctions, déclencheur, politiques, seau du Storage), et
-- les canaux Realtime sont nommés `moodboard_board_<code>`. Le script se rejoue sans
-- casse : chaque objet est créé s'il manque, ou remplacé.

/* ---------- tableaux ---------- */

create table if not exists public.moodboard_boards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text,
  doc jsonb not null default '{}'::jsonb,
  preview jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists moodboard_boards_owner_idx
  on public.moodboard_boards (owner, updated_at desc);

-- Le rail trie par date de modification : c'est la base qui la tient à jour.
create or replace function public.moodboard_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

drop trigger if exists moodboard_boards_touch on public.moodboard_boards;
create trigger moodboard_boards_touch
  before update on public.moodboard_boards
  for each row execute function public.moodboard_touch_updated_at();

-- Chacun ne lit et n'écrit que ses tableaux ; un tableau public se lit par tout le monde.
alter table public.moodboard_boards enable row level security;

drop policy if exists moodboard_boards_select on public.moodboard_boards;
create policy moodboard_boards_select on public.moodboard_boards
  for select to anon, authenticated
  using (is_public or owner = (select auth.uid()));

drop policy if exists moodboard_boards_insert on public.moodboard_boards;
create policy moodboard_boards_insert on public.moodboard_boards
  for insert to authenticated
  with check (owner = (select auth.uid()));

drop policy if exists moodboard_boards_update on public.moodboard_boards;
create policy moodboard_boards_update on public.moodboard_boards
  for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

drop policy if exists moodboard_boards_delete on public.moodboard_boards;
create policy moodboard_boards_delete on public.moodboard_boards
  for delete to authenticated
  using (owner = (select auth.uid()));

revoke all on public.moodboard_boards from anon, authenticated;
grant select on public.moodboard_boards to anon;
grant select, insert, update, delete on public.moodboard_boards to authenticated;

/* ---------- suppression du compte ---------- */

-- Le navigateur n'a pas le droit d'écrire dans `auth.users` : cette fonction le fait à sa
-- place, et ne sait supprimer que son appelant. Les tableaux partent avec (cascade) ; les
-- fichiers du Storage sont retirés avant, par le client, car la base refuse qu'on efface
-- `storage.objects` directement.
create or replace function public.moodboard_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end
$$;

revoke execute on function public.moodboard_delete_account() from public, anon;
grant execute on function public.moodboard_delete_account() to authenticated;

/* ---------- fichiers ---------- */

-- Seau public : les adresses des images se lisent sans compte. Chacun n'écrit, ne liste
-- et ne supprime que dans son dossier, nommé d'après son identifiant.
insert into storage.buckets (id, name, public, file_size_limit)
values ('moodboard_board_images', 'moodboard_board_images', true, 52428800)
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit;

drop policy if exists moodboard_images_select on storage.objects;
create policy moodboard_images_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'moodboard_board_images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists moodboard_images_insert on storage.objects;
create policy moodboard_images_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'moodboard_board_images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists moodboard_images_update on storage.objects;
create policy moodboard_images_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'moodboard_board_images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'moodboard_board_images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists moodboard_images_delete on storage.objects;
create policy moodboard_images_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'moodboard_board_images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
