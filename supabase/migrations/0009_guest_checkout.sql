create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

alter table public.orders
    add column if not exists customer_address text,
    add column if not exists stock_reserved boolean not null default false,
    add column if not exists delivery_code_attempts integer not null default 0;

alter table public.order_items
    add column if not exists business_id uuid references public.businesses(id) on delete cascade,
    add column if not exists product_name text,
    add column if not exists quantity integer,
    add column if not exists unit_price numeric(12,2),
    add column if not exists line_total numeric(12,2);

create or replace function public.create_guest_order(
    p_business_slug text,
    p_customer_name text,
    p_customer_phone text,
    p_customer_address text,
    p_payment_method text,
    p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions
as $$
declare
    v_business public.businesses%rowtype;
    v_product public.products%rowtype;
    v_item jsonb;
    v_order public.orders%rowtype;
    v_quantity integer;
    v_subtotal numeric(12,2) := 0;
    v_line_total numeric(12,2);
    v_item_count integer := 0;
    v_tracking_token text;
    v_delivery_code text;
    v_random bytea;
    v_code_number bigint;
    v_product_id uuid;
begin
    if length(trim(coalesce(p_customer_name, ''))) < 2 then
        raise exception 'Enter your full name.';
    end if;

    if length(regexp_replace(coalesce(p_customer_phone, ''), '[^0-9+]', '', 'g')) < 9 then
        raise exception 'Enter a valid phone number.';
    end if;

    if length(trim(coalesce(p_customer_address, ''))) < 5 then
        raise exception 'Enter your delivery address.';
    end if;

    if p_payment_method not in ('cash_on_delivery', 'mpesa_on_delivery') then
        raise exception 'Choose cash or M-Pesa on delivery.';
    end if;

    if jsonb_typeof(p_items) <> 'array'
       or jsonb_array_length(p_items) < 1
       or jsonb_array_length(p_items) > 30 then
        raise exception 'Your cart is empty or contains too many items.';
    end if;

    select *
    into v_business
    from public.businesses
    where slug = p_business_slug
      and status = 'active'
      and is_open = true
    for share;

    if not found then
        raise exception 'This gas business is unavailable or currently closed.';
    end if;

    for v_item in select value from jsonb_array_elements(p_items)
    loop
        v_item_count := v_item_count + 1;

        begin
            v_product_id := (v_item ->> 'product_id')::uuid;
            v_quantity := (v_item ->> 'quantity')::integer;
        exception when others then
            raise exception 'Your cart contains an invalid item.';
        end;

        if v_quantity < 1 or v_quantity > 20 then
            raise exception 'Each item quantity must be between 1 and 20.';
        end if;

        select *
        into v_product
        from public.products
        where id = v_product_id
          and business_id = v_business.id
          and is_active = true
        for update;

        if not found then
            raise exception 'A product in your cart is no longer available.';
        end if;

        if v_product.stock_quantity < v_quantity then
            raise exception 'Insufficient stock for %.', v_product.name;
        end if;

        v_line_total := v_product.price * v_quantity;
        v_subtotal := v_subtotal + v_line_total;
    end loop;

    v_random := extensions.gen_random_bytes(32);
    v_tracking_token := encode(v_random, 'hex');

    v_random := extensions.gen_random_bytes(4);
    v_code_number :=
        (
            get_byte(v_random, 0)::bigint * 16777216
          + get_byte(v_random, 1)::bigint * 65536
          + get_byte(v_random, 2)::bigint * 256
          + get_byte(v_random, 3)::bigint
        ) % 1000000;
    v_delivery_code := lpad(v_code_number::text, 6, '0');

    insert into public.orders (
        business_id,
        customer_name,
        customer_phone,
        customer_address,
        payment_method,
        payment_status,
        status,
        subtotal,
        total,
        tracking_token_hash,
        delivery_code_hash,
        stock_reserved
    )
    values (
        v_business.id,
        trim(p_customer_name),
        trim(p_customer_phone),
        trim(p_customer_address),
        p_payment_method,
        'due',
        'received',
        v_subtotal,
        v_subtotal,
        encode(extensions.digest(convert_to(v_tracking_token, 'UTF8'), 'sha256'), 'hex'),
        encode(extensions.digest(convert_to(v_delivery_code, 'UTF8'), 'sha256'), 'hex'),
        true
    )
    returning * into v_order;

    for v_item in select value from jsonb_array_elements(p_items)
    loop
        v_product_id := (v_item ->> 'product_id')::uuid;
        v_quantity := (v_item ->> 'quantity')::integer;

        select *
        into v_product
        from public.products
        where id = v_product_id
          and business_id = v_business.id
        for update;

        v_line_total := v_product.price * v_quantity;

        insert into public.order_items (
            order_id,
            business_id,
            product_id,
            product_name,
            quantity,
            unit_price,
            line_total
        )
        values (
            v_order.id,
            v_business.id,
            v_product.id,
            v_product.name,
            v_quantity,
            v_product.price,
            v_line_total
        );

        update public.products
        set stock_quantity = stock_quantity - v_quantity,
            updated_at = now()
        where id = v_product.id;
    end loop;

    return jsonb_build_object(
        'order_id', v_order.id,
        'order_number', v_order.order_number,
        'tracking_token', v_tracking_token,
        'delivery_code', v_delivery_code,
        'total', v_subtotal
    );
end;
$$;

revoke all on function public.create_guest_order(text, text, text, text, text, jsonb)
from public;

grant execute on function public.create_guest_order(text, text, text, text, text, jsonb)
to anon, authenticated;