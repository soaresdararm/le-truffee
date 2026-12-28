-- Apenas convites administrativos podem criar contas nesta loja.
create or replace function public.only_store_invites() returns trigger
language plpgsql set search_path = '' as $$
begin
 if not exists (select 1 from auth.users where id=new.id and invited_at is not null) then
   raise exception 'Invitation required';
 end if;
 return null;
end; $$;
revoke execute on function public.only_store_invites() from public,anon,authenticated;
create constraint trigger store_invitation_required after insert on auth.users
deferrable initially deferred for each row execute function public.only_store_invites();
