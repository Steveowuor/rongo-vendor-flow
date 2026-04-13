-- Seed Categories
insert into public.categories (name, slug, icon)
values 
    ('Boutique', 'boutique', 'ShoppingBag'),
    ('Food Products', 'food-products', 'Utensils'),
    ('Electronics', 'electronics', 'Smartphone'),
    ('Books', 'books', 'BookOpen'),
    ('Services', 'services', 'Briefcase'),
    ('Clothing', 'clothing', 'Shirt'),
    ('Fresh Produce', 'fresh-produce', 'Leaf')
on conflict (name) do nothing;