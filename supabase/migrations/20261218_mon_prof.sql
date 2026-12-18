-- Base de mon-prof-3d, déjà appliquée sur le projet gztgxcocdtacxdadfpxz.
create table public.progres (user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade, etat jsonb not null check (pg_column_size(etat) < 400000), maj timestamptz not null default now());
alter table public.progres enable row level security;
revoke all on public.progres from anon;
grant select, insert, update, delete on public.progres to authenticated;
create policy "lire le sien" on public.progres for select to authenticated using ((select auth.uid()) = user_id);
create policy "creer le sien" on public.progres for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "modifier le sien" on public.progres for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "supprimer le sien" on public.progres for delete to authenticated using ((select auth.uid()) = user_id);
create table public.compteurs (qui text not null, heure timestamptz not null, n integer not null default 0, primary key (qui, heure));
alter table public.compteurs enable row level security;
revoke all on public.compteurs from anon, authenticated;
grant all on public.compteurs to service_role;
create function public.compter(p_qui text, p_max integer) returns boolean language plpgsql security invoker set search_path = '' as $$
declare v integer;
begin
  delete from public.compteurs where heure < now() - interval '2 days';
  insert into public.compteurs as c (qui, heure, n) values (p_qui, date_trunc('hour', now()), 1) on conflict (qui, heure) do update set n = c.n + 1 returning n into v;
  return v <= p_max;
end $$;
revoke all on function public.compter(text, integer) from public, anon, authenticated;
grant execute on function public.compter(text, integer) to service_role;
create function public.supprimer_mon_compte() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'connexion requise'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
