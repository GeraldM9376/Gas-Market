create or replace function public.restore_order_stock()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
    v_item record;
begin
    if new.status in ('declined', 'cancelled')
       and old.status is distinct from new.status
       and coalesce(new.stock_reserved, false) = true then

        for v_item in
            select product_id, quantity
            from public.order_items
            where order_id = new.id
              and product_id is not null
        loop
            update public.products
            set stock_quantity = stock_quantity + v_item.quantity,
                updated_at = now()
            where id = v_item.product_id
              and business_id = new.business_id;
        end loop;

        new.stock_reserved := false;
    end if;

    return new;
end;
$$;

drop trigger if exists restore_stock_after_order_status_change on public.orders;

create trigger restore_stock_after_order_status_change
before update of status on public.orders
for each row
execute function public.restore_order_stock();


create or replace function public.track_guest_order(p_tracking_token text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions
as $$
declare
    v_order public.orders%rowtype;
    v_result jsonb;
begin
    if p_tracking_token is null
       or length(p_tracking_token) < 32
       or length(p_tracking_token) > 128 then
        raise exception 'Invalid tracking link.';
    end if;

    select *
    into v_order
    from public.orders
    where tracking_token_hash =
        encode(extensions.digest(convert_to(p_tracking_token, 'UTF8'), 'sha256'), 'hex')
    limit 1;

    if not found then
        raise exception 'Order not found. Check your tracking link.';
    end if;

    select jsonb_build_object(
        'order_number', v_order.order_number,
        'status', v_order.status,
        'payment_method', v_order.payment_method,
        'payment_status', v_order.payment_status,
        'total', v_order.total,
        'customer_name', v_order.customer_name,
        'customer_address', v_order.customer_address,
        'created_at', v_order.created_at,
        'updated_at', v_order.updated_at,
        'delivered_at', v_order.delivered_at,
        'business_name', b.name,
        'business_phone', b.phone,
        'business_whatsapp', b.whatsapp,
        'items', coalesce((
            select jsonb_agg(jsonb_build_object(
                'name', coalesce(oi.product_name, p.name, 'Product'),
                'quantity', oi.quantity,
                'unit_price', oi.unit_price,
                'line_total', oi.line_total
            ))
            from public.order_items oi
            left join public.products p on p.id = oi.product_id
            where oi.order_id = v_order.id
        ), '[]'::jsonb)
    )
    into v_result
    from public.businesses b
    where b.id = v_order.business_id;

    return v_result;
end;
$$;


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
       or length(p_tracking_token) < 32
       or length(p_tracking_token) > 128 then
        raise exception 'Invalid tracking link.';
    end if;

    select *
    into v_order
    from public.orders
    where tracking_token_hash =
        encode(extensions.digest(convert_to(p_tracking_token, 'UTF8'), 'sha256'), 'hex')
    for update;

    if not found then
        raise exception 'Order not found. Check your tracking link.';
    end if;

    if v_order.status = 'received' then
        update public.orders
        set status = 'cancelled',
            updated_at = now()
        where id = v_order.id;

        v_new_status := 'cancelled';

    elsif v_order.status in ('accepted', 'rider_assigned') then
        update public.orders
        set status = 'cancellation_requested',
            updated_at = now()
        where id = v_order.id;

        v_new_status := 'cancellation_requested';

    else
        raise exception 'This order can no longer be cancelled online. Contact the business.';
    end if;

    return jsonb_build_object(
        'status', v_new_status,
        'message',
        case
            when v_new_status = 'cancelled'
                then 'Your order has been cancelled.'
            else 'Your cancellation request has been sent to the business for review.'
        end
    );
end;
$$;

revoke all on function public.track_guest_order(text) from public;
revoke all on function public.request_guest_order_cancellation(text) from public;

grant execute on function public.track_guest_order(text) to anon, authenticated;
grant execute on function public.request_guest_order_cancellation(text) to anon, authenticated;