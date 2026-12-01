-- Business registration foundation.
-- Signup metadata can request a pending business application,
-- but cannot grant an approved role.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    new_business_id uuid;
    requested_business_name text;
    requested_business_slug text;
begin
    insert into public.profiles (id, full_name, phone)
    values (
        new.id,
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'phone'
    )
    on conflict (id) do nothing;

    if new.raw_user_meta_data ->> 'signup_type' = 'business_owner' then
        requested_business_name :=
            nullif(trim(new.raw_user_meta_data ->> 'business_name'), '');

        requested_business_slug :=
            nullif(trim(new.raw_user_meta_data ->> 'business_slug'), '');

        if requested_business_name is not null
           and requested_business_slug is not null then

            insert into public.businesses (
                name,
                slug,
                phone,
                whatsapp_number,
                status,
                is_open
            )
            values (
                requested_business_name,
                requested_business_slug,
                new.raw_user_meta_data ->> 'phone',
                new.raw_user_meta_data ->> 'phone',
                'pending',
                false
            )
            returning id into new_business_id;

            insert into public.business_members (
                business_id,
                user_id,
                role
            )
            values (
                new_business_id,
                new.id,
                'owner'
            )
            on conflict (business_id, user_id) do nothing;
        end if;
    end if;

    return new;
end;
$$;

-- Allow Super Admins to review and update user profiles.
create policy "Super admins manage profiles"
on public.profiles
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

-- Allow Super Admins to manage business memberships.
create policy "Super admins manage business memberships"
on public.business_members
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());