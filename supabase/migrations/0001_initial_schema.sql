create extension if not exists pgcrypto;

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    phone text,
    role text not null default 'customer'
        check (role in ('super_admin', 'business_owner', 'rider', 'customer')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    description text,
    logo_url text,
    phone text,
    whatsapp_number text,
    email text,
    address text,
    latitude double precision,
    longitude double precision,
    status text not null default 'pending'
        check (status in ('pending', 'active', 'suspended', 'rejected')),
    is_open boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.business_members (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    role text not null default 'owner'
        check (role in ('owner', 'manager', 'staff')),
    created_at timestamptz not null default now(),
    unique (business_id, user_id)
);

create table if not exists public.business_settings (
    business_id uuid primary key references public.businesses(id) on delete cascade,
    currency text not null default 'KES',
    free_delivery boolean not null default true check (free_delivery = true),
    order_notifications boolean not null default true,
    settings jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id) on delete cascade,
    name text not null,
    description text,
    category text not null
        check (category in ('refill', 'new_cylinder', 'exchange', 'accessory')),
    brand text,
    weight_kg numeric(8,2),
    price numeric(12,2) not null check (price >= 0),
    stock_quantity integer not null default 0 check (stock_quantity >= 0),
    image_url text,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (id, business_id)
);

create table if not exists public.delivery_zones (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id) on delete cascade,
    name text not null,
    description text,
    boundary jsonb,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.customers (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id) on delete cascade,
    full_name text not null,
    phone text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (business_id, phone),
    unique (id, business_id)
);

create table if not exists public.riders (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id) on delete cascade,
    user_id uuid references public.profiles(id) on delete set null,
    full_name text not null,
    phone text not null,
    vehicle_type text,
    vehicle_registration text,
    is_available boolean not null default true,
    created_at timestamptz not null default now(),
    unique (id, business_id)
);

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id),
    customer_id uuid,
    rider_id uuid,
    order_number bigint generated always as identity,
    tracking_token_hash text not null unique,
    delivery_code_hash text,
    customer_name text not null,
    customer_phone text not null,
    delivery_address text not null,
    delivery_latitude double precision,
    delivery_longitude double precision,
    delivery_instructions text,
    status text not null default 'received'
        check (status in (
            'received', 'accepted', 'declined', 'rider_assigned',
            'picked_up', 'on_the_way', 'arriving', 'delivered',
            'cancellation_requested', 'cancelled'
        )),
    payment_method text not null
        check (payment_method in ('cash_on_delivery', 'mpesa_on_delivery')),
    payment_status text not null default 'due'
        check (payment_status in ('due', 'paid', 'failed', 'refunded')),
    subtotal numeric(12,2) not null check (subtotal >= 0),
    total numeric(12,2) not null check (total >= 0),
    estimated_delivery_at timestamptz,
    cancellation_reason text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    delivered_at timestamptz,
    foreign key (customer_id, business_id)
        references public.customers(id, business_id),
    foreign key (rider_id, business_id)
        references public.riders(id, business_id),
    check (total = subtotal)
);

create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    business_id uuid not null,
    product_id uuid,
    product_name text not null,
    quantity integer not null check (quantity > 0),
    unit_price numeric(12,2) not null check (unit_price >= 0),
    line_total numeric(12,2) not null check (line_total >= 0),
    created_at timestamptz not null default now(),
    foreign key (product_id, business_id)
        references public.products(id, business_id),
    unique (id, business_id)
);

create table if not exists public.stock_movements (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id),
    product_id uuid not null,
    movement_type text not null
        check (movement_type in ('restock', 'sale', 'adjustment', 'return')),
    quantity_change integer not null check (quantity_change <> 0),
    reason text,
    order_id uuid references public.orders(id),
    created_by uuid references public.profiles(id),
    created_at timestamptz not null default now(),
    foreign key (product_id, business_id)
        references public.products(id, business_id)
);

create table if not exists public.payments (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id),
    order_id uuid not null references public.orders(id),
    method text not null
        check (method in ('cash_on_delivery', 'mpesa_on_delivery')),
    amount numeric(12,2) not null check (amount >= 0),
    status text not null default 'pending'
        check (status in ('pending', 'verified', 'failed', 'refunded')),
    provider_reference text,
    verified_at timestamptz,
    created_at timestamptz not null default now()
);

create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references public.businesses(id),
    order_id uuid not null references public.orders(id),
    customer_name text not null,
    rating integer not null check (rating between 1 and 5),
    comment text,
    response text,
    is_published boolean not null default true,
    created_at timestamptz not null default now(),
    unique (order_id)
);

create table if not exists public.audit_logs (
    id uuid primary key default gen_random_uuid(),
    business_id uuid references public.businesses(id) on delete set null,
    actor_id uuid references public.profiles(id) on delete set null,
    action text not null,
    entity_type text not null,
    entity_id uuid,
    details jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_business_members_user
    on public.business_members(user_id);
create index if not exists idx_products_business
    on public.products(business_id);
create index if not exists idx_orders_business_created
    on public.orders(business_id, created_at desc);
create index if not exists idx_orders_rider
    on public.orders(rider_id);
create index if not exists idx_order_items_order
    on public.order_items(order_id);
create index if not exists idx_stock_movements_product
    on public.stock_movements(product_id, created_at desc);
create index if not exists idx_reviews_business
    on public.reviews(business_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, full_name, phone)
    values (
        new.id,
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'phone'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1 from public.profiles
        where id = (select auth.uid())
        and role = 'super_admin'
    );
$$;

create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select
        public.is_super_admin()
        or exists (
            select 1 from public.business_members
            where business_id = target_business_id
            and user_id = (select auth.uid())
        );
$$;

create or replace function public.has_business_role(
    target_business_id uuid,
    allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select
        public.is_super_admin()
        or exists (
            select 1 from public.business_members
            where business_id = target_business_id
            and user_id = (select auth.uid())
            and role = any(allowed_roles)
        );
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists businesses_updated_at on public.businesses;
create trigger businesses_updated_at before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.business_settings enable row level security;
alter table public.products enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.customers enable row level security;
alter table public.riders enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.audit_logs enable row level security;

create policy "Profiles readable by owner or super admin"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_super_admin());

create policy "Active businesses are publicly visible"
on public.businesses for select to anon, authenticated
using (status = 'active' or public.is_business_member(id));

create policy "Super admins manage businesses"
on public.businesses for all to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Members can view their memberships"
on public.business_members for select to authenticated
using (user_id = (select auth.uid()) or public.is_super_admin());

create policy "Members view business settings"
on public.business_settings for select to authenticated
using (public.is_business_member(business_id));

create policy "Business managers manage settings"
on public.business_settings for all to authenticated
using (public.has_business_role(business_id, array['owner', 'manager']))
with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy "Active products are publicly visible"
on public.products for select to anon, authenticated
using (
    is_active and exists (
        select 1 from public.businesses b
        where b.id = business_id and b.status = 'active'
    )
    or public.is_business_member(business_id)
);

create policy "Business members manage products"
on public.products for all to authenticated
using (public.has_business_role(business_id, array['owner', 'manager', 'staff']))
with check (public.has_business_role(business_id, array['owner', 'manager', 'staff']));

create policy "Active delivery zones are publicly visible"
on public.delivery_zones for select to anon, authenticated
using (
    is_active and exists (
        select 1 from public.businesses b
        where b.id = business_id and b.status = 'active'
    )
    or public.is_business_member(business_id)
);

create policy "Business managers manage delivery zones"
on public.delivery_zones for all to authenticated
using (public.has_business_role(business_id, array['owner', 'manager']))
with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy "Business members view customers"
on public.customers for select to authenticated
using (public.is_business_member(business_id));

create policy "Business members view riders"
on public.riders for select to authenticated
using (
    public.is_business_member(business_id)
    or user_id = (select auth.uid())
);

create policy "Business managers manage riders"
on public.riders for all to authenticated
using (public.has_business_role(business_id, array['owner', 'manager']))
with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy "Business members view orders"
on public.orders for select to authenticated
using (
    public.is_business_member(business_id)
    or exists (
        select 1 from public.riders r
        where r.id = rider_id and r.user_id = (select auth.uid())
    )
);

create policy "Business managers update orders"
on public.orders for update to authenticated
using (public.has_business_role(business_id, array['owner', 'manager', 'staff']))
with check (public.has_business_role(business_id, array['owner', 'manager', 'staff']));

create policy "Business members view order items"
on public.order_items for select to authenticated
using (public.is_business_member(business_id));

create policy "Business members view stock movements"
on public.stock_movements for select to authenticated
using (public.is_business_member(business_id));

create policy "Business members view payments"
on public.payments for select to authenticated
using (public.is_business_member(business_id));

create policy "Published reviews are public"
on public.reviews for select to anon, authenticated
using (is_published or public.is_business_member(business_id));

create policy "Business managers manage reviews"
on public.reviews for all to authenticated
using (public.has_business_role(business_id, array['owner', 'manager']))
with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy "Business members view audit logs"
on public.audit_logs for select to authenticated
using (
    public.is_super_admin()
    or (business_id is not null and public.is_business_member(business_id))
);

-- Sensitive inserts, payments, order creation, stock changes,
-- membership changes and audit writes will be performed by
-- validated server-side operations in later backend steps.