-- Run once in the SQL editor of the project that owns JourPapers.
begin;

create table if not exists public.jourpapers_cloud_saves (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  version integer not null default 1 check (version >= 1),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and payload @> '{"schema":1}'::jsonb
    and coalesce(jsonb_typeof(payload->'game'),'') = 'object'
    and coalesce(jsonb_typeof(payload->'intervals'),'') = 'array'
    and octet_length(payload::text) <= 1000000
  ),
  updated_at timestamptz not null default now()
);

alter table public.jourpapers_cloud_saves enable row level security;
alter table public.jourpapers_cloud_saves force row level security;

revoke all on public.jourpapers_cloud_saves from anon, authenticated;
grant select on public.jourpapers_cloud_saves to authenticated;
grant insert (payload) on public.jourpapers_cloud_saves to authenticated;
grant update (version, payload) on public.jourpapers_cloud_saves to authenticated;

drop policy if exists jp_read_own_save on public.jourpapers_cloud_saves;
create policy jp_read_own_save on public.jourpapers_cloud_saves for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists jp_insert_own_save on public.jourpapers_cloud_saves;
create policy jp_insert_own_save on public.jourpapers_cloud_saves for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists jp_update_own_save on public.jourpapers_cloud_saves;
create policy jp_update_own_save on public.jourpapers_cloud_saves for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create or replace function public.jp_cloud_save_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.version <> old.version + 1 then
    raise exception 'Cloud save version must advance by one';
  end if;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
drop trigger if exists jp_cloud_save_touch_before_update on public.jourpapers_cloud_saves;
create trigger jp_cloud_save_touch_before_update
before update on public.jourpapers_cloud_saves
for each row execute function public.jp_cloud_save_touch();
commit;
