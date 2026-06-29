-- Initial Schema for Evolution OS
-- Skate Shop Alien, Santos-SP, Since 1999

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles (users)
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text unique not null,
    full_name text,
    is_admin boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- 2. Categories
create table public.categories (
    id uuid default gen_random_uuid() primary key,
    name text unique not null,
    slug text unique not null,
    display_order integer default 0,
    active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.categories enable row level security;

-- 3. Brands
create table public.brands (
    id uuid default gen_random_uuid() primary key,
    name text unique not null,
    slug text unique not null,
    logo_url text,
    active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.brands enable row level security;

-- 4. Products
create table public.products (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    slug text unique not null,
    category_id uuid references public.categories(id) on delete set null,
    brand_id uuid references public.brands(id) on delete set null,
    description_short text,
    description_long text,
    specifications text,
    price decimal(10, 2) not null check (price >= 0),
    price_promo decimal(10, 2) check (price_promo >= 0),
    cost_price decimal(10, 2) check (cost_price >= 0),
    status text default 'ativo' not null, -- 'ativo', 'ultimas_unidades', 'vitrine', 'acervo', 'originals', 'esgotado', 'oculto'
    show_on_home boolean default false,
    is_featured boolean default false,
    is_originals boolean default false,
    is_acervo boolean default false,
    total_sold integer default 0,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.products enable row level security;

-- 5. Product Variants (sizes, colors, stock)
create table public.product_variants (
    id uuid default gen_random_uuid() primary key,
    product_id uuid references public.products(id) on delete cascade not null,
    size text,
    color text,
    sku text,
    stock_total integer default 0 check (stock_total >= 0),
    stock_reserved integer default 0 check (stock_reserved >= 0),
    active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.product_variants enable row level security;

-- 6. Product Images
create table public.product_images (
    id uuid default gen_random_uuid() primary key,
    product_id uuid references public.products(id) on delete cascade not null,
    image_url text not null,
    alt_text text,
    display_order integer default 0,
    is_cover boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.product_images enable row level security;

-- 7. Inventory Movements
create table public.inventory_movements (
    id uuid default gen_random_uuid() primary key,
    variant_id uuid references public.product_variants(id) on delete cascade not null,
    type text not null, -- 'entrada', 'venda_online', 'venda_manual', 'ajuste', 'devolucao', 'perda', 'reserva', 'cancelamento'
    quantity integer not null,
    reason text,
    notes text,
    created_by text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.inventory_movements enable row level security;

-- 8. Customers
create table public.customers (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    email text,
    phone text,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.customers enable row level security;

-- 9. Orders
create table public.orders (
    id uuid default gen_random_uuid() primary key,
    customer_id uuid references public.customers(id) on delete set null,
    stripe_session_id text,
    mp_preference_id text,
    payment_gateway text, -- 'stripe', 'mercadopago'
    subtotal decimal(10, 2) not null,
    discount decimal(10, 2) default 0.00,
    shipping_cost decimal(10, 2) default 0.00,
    total_amount decimal(10, 2) not null,
    shipping_method text, -- 'retirada', 'frete_fixo', 'combinar'
    shipping_address text,
    coupon_code text,
    status_payment text default 'aguardando' not null, -- 'aguardando', 'pago', 'falhou', 'reembolsado', 'cancelado'
    status_delivery text default 'novo' not null, -- 'novo', 'em_separacao', 'pronto_retirada', 'enviado', 'entregue', 'cancelado'
    customer_notes text,
    internal_notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

-- 10. Order Items
create table public.order_items (
    id uuid default gen_random_uuid() primary key,
    order_id uuid references public.orders(id) on delete cascade not null,
    variant_id uuid references public.product_variants(id) on delete set null not null,
    product_name text not null,
    variant_label text,
    quantity integer not null check (quantity > 0),
    unit_price decimal(10, 2) not null
);

alter table public.order_items enable row level security;

-- 11. Manual Sales
create table public.manual_sales (
    id uuid default gen_random_uuid() primary key,
    created_by uuid references public.profiles(id) on delete set null,
    customer_name text,
    customer_phone text,
    subtotal decimal(10, 2) not null,
    discount decimal(10, 2) default 0.00,
    total_amount decimal(10, 2) not null,
    payment_method text not null, -- 'pix', 'dinheiro', 'cartao', 'transferencia', 'outro'
    notes text,
    sale_date timestamp with time zone default timezone('utc'::text, now()) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.manual_sales enable row level security;

-- 12. Manual Sale Items
create table public.manual_sale_items (
    id uuid default gen_random_uuid() primary key,
    sale_id uuid references public.manual_sales(id) on delete cascade not null,
    variant_id uuid references public.product_variants(id) on delete set null not null,
    product_name text not null,
    variant_label text,
    quantity integer not null check (quantity > 0),
    unit_price decimal(10, 2) not null
);

alter table public.manual_sale_items enable row level security;

-- 13. Coupons
create table public.coupons (
    id uuid default gen_random_uuid() primary key,
    code text unique not null,
    discount_type text not null, -- 'porcentagem', 'valor_fixo'
    value decimal(10, 2) not null,
    min_order_value decimal(10, 2),
    limit_uses integer,
    current_uses integer default 0,
    expires_at timestamp with time zone,
    active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.coupons enable row level security;

-- 14. Site Settings (Key-Value pairs)
create table public.site_settings (
    id uuid default gen_random_uuid() primary key,
    key text unique not null,
    value text not null,
    type text default 'text' not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.site_settings enable row level security;

-- 15. Timeline Items (History Page)
create table public.timeline_items (
    id uuid default gen_random_uuid() primary key,
    year integer not null,
    title text not null,
    description text,
    image_url text,
    display_order integer default 0,
    active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.timeline_items enable row level security;

-- 16. Content Pages (Legal terms etc)
create table public.content_pages (
    id uuid default gen_random_uuid() primary key,
    slug text unique not null,
    title text not null,
    content text not null,
    meta_title text,
    meta_description text,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.content_pages enable row level security;


-- ============================================
-- Security Policies (RLS)
-- ============================================

-- Helper Function for Admin Validation (Avoids RLS Infinite Recursion)
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and is_admin = true
  );
end;
$$ language plpgsql security definer;


-- Profile Policies
create policy "Allow users to view own profile" on public.profiles
    for select using (auth.uid() = id);

create policy "Allow admins complete access to profiles" on public.profiles
    for all using ( public.is_admin() );

-- Category Policies
create policy "Allow public read-only access to categories" on public.categories
    for select using (active = true);

create policy "Allow admins full access to categories" on public.categories
    for all using ( public.is_admin() );

-- Brand Policies
create policy "Allow public read-only access to brands" on public.brands
    for select using (active = true);

create policy "Allow admins full access to brands" on public.brands
    for all using ( public.is_admin() );

-- Product Policies
create policy "Allow public read-only access to active products" on public.products
    for select using (status != 'oculto');

create policy "Allow admins full access to products" on public.products
    for all using ( public.is_admin() );

-- Product Variant Policies
create policy "Allow public read-only access to variants" on public.product_variants
    for select using (
        exists (
            select 1 from public.products
            where id = product_variants.product_id and status != 'oculto'
        )
    );

create policy "Allow admins full access to variants" on public.product_variants
    for all using ( public.is_admin() );

-- Product Image Policies
create policy "Allow public read-only access to images" on public.product_images
    for select using (
        exists (
            select 1 from public.products
            where id = product_images.product_id and status != 'oculto'
        )
    );

create policy "Allow admins full access to images" on public.product_images
    for all using ( public.is_admin() );

-- Inventory Movements Policies
create policy "Allow admins full access to inventory movements" on public.inventory_movements
    for all using ( public.is_admin() );

-- Customer Policies
create policy "Allow admins full access to customers" on public.customers
    for all using ( public.is_admin() );

-- Order Policies
create policy "Allow admins full access to orders" on public.orders
    for all using ( public.is_admin() );

create policy "Allow users to view own orders" on public.orders
    for select using (
        exists (
            select 1 from public.profiles
            where id = auth.uid() and email = (select email from public.customers where id = orders.customer_id)
        )
    );

-- Order Items Policies
create policy "Allow admins full access to order items" on public.order_items
    for all using ( public.is_admin() );

-- Manual Sales Policies
create policy "Allow admins full access to manual sales" on public.manual_sales
    for all using ( public.is_admin() );

-- Manual Sale Items Policies
create policy "Allow admins full access to manual sale items" on public.manual_sale_items
    for all using ( public.is_admin() );

-- Coupon Policies
create policy "Allow admins full access to coupons" on public.coupons
    for all using ( public.is_admin() );

-- Site Settings Policies
create policy "Allow public read access to settings" on public.site_settings
    for select using (true);

create policy "Allow admins full access to settings" on public.site_settings
    for all using ( public.is_admin() );

-- Timeline Items Policies
create policy "Allow public read access to timeline" on public.timeline_items
    for select using (active = true);

create policy "Allow admins full access to timeline" on public.timeline_items
    for all using ( public.is_admin() );

-- Content Pages Policies
create policy "Allow public read access to content pages" on public.content_pages
    for select using (true);

create policy "Allow admins full access to content pages" on public.content_pages
    for all using ( public.is_admin() );

-- ============================================
-- Triggers and Functions
-- ============================================

-- Function to handle new user registration from auth schema
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, is_admin)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    false -- By default not an admin
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger for updated_at in products
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_products_updated_at
    before update on public.products
    for each row execute procedure update_updated_at_column();

-- Function to increment total_sold for products
create or replace function public.increment_total_sold(prod_id uuid, qty integer)
returns void as $$
begin
  update public.products
  set total_sold = total_sold + qty
  where id = prod_id;
end;
$$ language plpgsql security definer;

