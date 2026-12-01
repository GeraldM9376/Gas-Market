alter table public.orders
    add column if not exists cancellation_requested_from text;

create or replace function public.request_guest_order_cancellation(
    p_tracking_token text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions
as $$
declare
    v_order public.orders%rowtype;
    v_new_status text;
begin
    if p_tracking_token is null
       or length(p_tracking_token) <> 64 then
        raise exception 'Invalid tracking link.';
    end if;

    select *
    into v_order
    from public.orders
    where tracking_token_hash =
        encode(extensions.digest(convert_to(p_tracking_token, 'UTF8'), 'sha256'), 'hex')
    for update;

    if not found then
        raise exception 'Order not found.';
    end if;

    if v_order.status = 'received' then
        update public.orders
        set status = 'cancelled',
            updated_at = now()
        where id = v_order.id;

        v_new_status := 'cancelled';

    elsif v_order.status in ('accepted', 'rider_assigned') then
        update public.orders
        set cancellation_requested_from = status,
            status = 'cancellation_requested',
            updated_at = now()
        where id = v_order.id;

        v_new_status := 'cancellation_requested';

    else
        raise exception 'This order can no longer be cancelled online.';
    end if;

    return jsonb_build_object(
        'status', v_new_status,
        'message',
        case
            when v_new_status = 'cancelled'
                then 'Your order has been cancelled.'
            else 'Your cancellation request has been sent to the business.'
        end
    );
end;
$$;


create or replace function public.review_order_cancellation(
    target_order_id uuid,
    approve_request boolean,
    review_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
    v_order public.orders%rowtype;
    v_restored_status text;
begin
    if auth.uid() is null then
        raise exception 'Authentication required.';
    end if;

    select *
    into v_order
    from public.orders
    where id = target_order_id
    for update;

    if not found then
        raise exception 'Order not found.';
    end if;

    if not public.has_business_role(
        v_order.business_id,
        array['owner', 'manager']
    ) then
        raise exception 'You are not authorised to review this cancellation.';
    end if;

    if v_order.status <> 'cancellation_requested' then
        raise exception 'This order has no pending cancellation request.';
    end if;

    if approve_request then
        update public.orders
        set status = 'cancelled',
            cancellation_requested_from = null,
            updated_at = now()
        where id = target_order_id;

        return jsonb_build_object(
            'success', true,
            'status', 'cancelled',
            'message', 'Cancellation approved. Reserved stock has been restored.'
        );
    end if;

    v_restored_status := coalesce(v_order.cancellation_requested_from, 'accepted');

    if v_restored_status not in ('accepted', 'rider_assigned') then
        v_restored_status := 'accepted';
    end if;

    update public.orders
    set status = v_restored_status,
        cancellation_requested_from = null,
        updated_at = now()
    where id = target_order_id;

    return jsonb_build_object(
        'success', true,
        'status', v_restored_status,
        'message', 'Cancellation rejected. The order has returned to its previous status.'
    );
end;
$$;

revoke all on function public.review_order_cancellation(uuid, boolean, text)
from public, anon;

grant execute on function public.review_order_cancellation(uuid, boolean, text)
to authenticated;

revoke all on function public.request_guest_order_cancellation(text)
from public;

grant execute on function public.request_guest_order_cancellation(text)
to anon, authenticated;