-- Optional dev fixtures — run after schema.sql + functions.sql
insert into soaps (name, recipe, ingredients, price, stock, low_stock_at, category, notes)
values
  ('Rose Garden', 'Cold process. Mix lye with rose water, add oils at trace, pour and cure 4 weeks.',
   ARRAY['coconut oil', 'olive oil', 'rose water', 'rose clay', 'rose fragrance'],
   350, 12, 5, 'gift', 'Best seller for gifting'),
  ('Lavender Dreams', 'Hot process. Saponify oils, add lavender EO at light trace.',
   ARRAY['shea butter', 'castor oil', 'lavender essential oil', 'purple mica'],
   320, 3, 5, 'wedding', 'Good for wedding favors'),
  ('Charcoal Detox', 'Cold process with activated charcoal for deep cleanse.',
   ARRAY['coconut oil', 'activated charcoal', 'tea tree oil', 'peppermint oil'],
   380, 0, 5, 'corporate', 'Discontinued temporarily');

insert into customers (name, phone, notes)
values
  ('Priya Sharma', '919876543210', 'Regular buyer, prefers rose variants'),
  ('Meera Patel', '919123456789', 'Bulk order for wedding in June');

insert into sales (customer_id, sale_date, channel, payment_status, total)
select c.id, current_date - 5, 'walk_in', 'paid', 700
from customers c where c.phone = '919876543210';
