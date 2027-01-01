drop policy if exists profiles_own on public.profiles;
create policy profiles_select_own on public.profiles for select using (id = auth.uid());
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create or replace function public.prevent_self_role_change() returns trigger language plpgsql as $$ begin if new.role is distinct from old.role and coalesce(auth.role(),'') <> 'service_role' then raise exception 'Role changes require trusted server administration'; end if; return new; end; $$;
drop trigger if exists prevent_self_role_change_trigger on public.profiles;
create trigger prevent_self_role_change_trigger before update on public.profiles for each row execute procedure public.prevent_self_role_change();
revoke insert, delete on public.profiles from authenticated;
grant select, update on public.profiles to authenticated;