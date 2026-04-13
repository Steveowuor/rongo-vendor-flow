-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create profiles table
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text unique not null,
    full_name text,
    avatar_url text,
    role text check (role in ('Buyer', 'Vendor', 'Admin')) default 'Buyer',
    shop_name text,
    is_approved boolean default false,
    joined_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone" on public.profiles
    for select using (true);

create policy "Users can update own profile" on public.profiles
    for update using (auth.uid() = id);

create policy "Admins can update all profiles" on public.profiles
    for update using (
        exists (
            select 1 from public.profiles
            where profiles.id = auth.uid() and profiles.role = 'Admin'
        )
    );

-- Create categories table
create table if not exists public.categories (
    id uuid default uuid_generate_v4() primary key,
    name text unique not null,
    slug text unique not null,
    icon text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on categories
alter table public.categories enable row level security;

create policy "Categories are viewable by everyone" on public.categories
    for select using (true);

-- Create products table
create table if not exists public.products (
    id uuid default uuid_generate_v4() primary key,
    vendor_id uuid references public.profiles(id) on delete cascade not null,
    name text not null,
    description text,
    price numeric not null check (price >= 0),
    category_id uuid references public.categories(id) on delete set null,
    image_url text,
    condition text check (condition in ('New', 'Used')) default 'New',
    is_available boolean default true,
    is_approved boolean default false,
    rating numeric default 5,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on products
alter table public.products enable row level security;

-- Products Policies
create policy "Approved products are viewable by everyone" on public.products
    for select using (is_approved = true);

create policy "Vendors can view their own products regardless of approval" on public.products
    for select using (auth.uid() = vendor_id);

create policy "Vendors can insert their own products" on public.products
    for insert with check (auth.uid() = vendor_id);

create policy "Vendors can update their own products" on public.products
    for update using (auth.uid() = vendor_id);

create policy "Admins can do everything on products" on public.products
    for all using (
        exists (
            select 1 from public.profiles
            where profiles.id = auth.uid() and profiles.role = 'Admin'
        )
    );

-- Create orders table
create table if not exists public.orders (
    id uuid default uuid_generate_v4() primary key,
    buyer_id uuid references public.profiles(id) on delete set null,
    buyer_name text, -- For guest checkout
    hostel_name text not null,
    room_number text not null,
    contact_phone text not null,
    total_amount numeric not null check (total_amount >= 0),
    commission_amount numeric not null default 0,
    status text check (status in ('Pending', 'Paid', 'Processing', 'Delivered', 'Cancelled')) default 'Pending',
    payment_method text check (payment_method in ('MPESA', 'CASH')) default 'MPESA',
    is_guest boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on orders
alter table public.orders enable row level security;

-- Orders Policies
create policy "Users can view their own orders" on public.orders
    for select using (auth.uid() = buyer_id);

create policy "Vendors can view orders for their products" on public.orders
    for select using (
        exists (
            select 1 from public.order_items
            join public.products on order_items.product_id = products.id
            where order_items.order_id = orders.id and products.vendor_id = auth.uid()
        )
    );

create policy "Admins can view all orders" on public.orders
    for select using (
        exists (
            select 1 from public.profiles
            where profiles.id = auth.uid() and profiles.role = 'Admin'
        )
    );

create policy "Anyone can insert orders (guest checkout)" on public.orders
    for insert with check (true);

-- Create order_items table
create table if not exists public.order_items (
    id uuid default uuid_generate_v4() primary key,
    order_id uuid references public.orders(id) on delete cascade not null,
    product_id uuid references public.products(id) on delete set null,
    quantity integer not null check (quantity > 0),
    price_at_time numeric not null check (price_at_time >= 0)
);

-- Enable RLS on order_items
alter table public.order_items enable row level security;

-- Order Items Policies
create policy "Viewable if parent order is viewable" on public.order_items
    for select using (
        exists (
            select 1 from public.orders
            where orders.id = order_items.order_id
        )
    );

create policy "Anyone can insert order items" on public.order_items
    for insert with check (true);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, is_approved, shop_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    coalesce(new.raw_user_meta_data->>'role', 'Buyer'),
    case when coalesce(new.raw_user_meta_data->>'role', 'Buyer') = 'Vendor' then false else true end,
    new.raw_user_meta_data->>'shop_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create indexes for performance
create index if not exists products_vendor_id_idx on public.products(vendor_id);
create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists orders_buyer_id_idx on public.orders(buyer_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_product_id_idx on public.order_items(product_id);