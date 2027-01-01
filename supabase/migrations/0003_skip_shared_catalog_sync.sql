create or replace function public.log_sync_change() returns trigger language plpgsql security definer set search_path=public as $$
declare d jsonb; record_owner uuid; begin
d:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
record_owner:=(d->>'owner_id')::uuid;
if record_owner is not null then
  insert into public.sync_changes(owner_id,entity_type,entity_id,operation,entity_version)
  values(record_owner,tg_table_name,(d->>'id')::uuid,case when tg_op='DELETE' then 'delete' else 'upsert' end,coalesce((d->>'version')::integer,1));
end if;
if tg_op='DELETE' then return old; end if;
return new;
end; $$;