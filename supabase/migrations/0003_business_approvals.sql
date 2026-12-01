-- Secure, transactional business application review.

create or replace function public.approve_business_application(
    target_business_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    owner_count integer;
begin
    if not public.is_super_admin() then
        raise exception 'Only Super Admins can approve businesses.';
    end if;

    perform 1
    from public.businesses
    where id = target_business_id
    for update;

    if not found then
        raise exception 'Business application not found.';
    end if;

    if not exists (
        select 1
        from public.businesses
        where id = target_business_id
          and status = 'pending'
    ) then
        raise exception 'Only pending applications can be approved.';
    end if;

    select count(*)
    into owner_count
    from public.business_members
    where business_id = target_business_id
      and role = 'owner';

    if owner_count = 0 then
        raise exception 'This application has no registered owner.';
    end if;

    update public.profiles
    set role = 'business_owner'
    where id in (
        select user_id
        from public.business_members
        where business_id = target_business_id
          and role = 'owner'
    )
    and role = 'customer';

    update public.businesses
    set status = 'active',
        is_open = true
    where id = target_business_id;
end;
$$;

create or replace function public.reject_business_application(
    target_business_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if not public.is_super_admin() then
        raise exception 'Only Super Admins can reject businesses.';
    end if;

    update public.businesses
    set status = 'rejected',
        is_open = false
    where id = target_business_id
      and status = 'pending';

    if not found then
        raise exception 'Pending business application not found.';
    end if;
end;
$$;

revoke all on function public.approve_business_application(uuid)
from public, anon;

revoke all on function public.reject_business_application(uuid)
from public, anon;

grant execute on function public.approve_business_application(uuid)
to authenticated;

grant execute on function public.reject_business_application(uuid)
to authenticated;