-- GlowCraft Admin — RPCs and Triggers
-- Run AFTER schema.sql

-- Recompute sales.total whenever sale_items change (defense-in-depth)
create or replace function recompute_sale_total() returns trigger language plpgsql security definer as $$
begin
  update sales s
     set total = coalesce((select sum(line_total) from sale_items where sale_id = s.id), 0)
   where s.id = coalesce(new.sale_id, old.sale_id);
  return null;
end;
$$;

drop trigger if exists sale_items_total_aiud on sale_items;
create trigger sale_items_total_aiud
after insert or update or delete on sale_items
for each row execute function recompute_sale_total();

-- Atomically create a sale, decrement stock, raise on insufficient stock
create or replace function create_sale(
  p_customer_id    uuid,
  p_sale_date      date,
  p_channel        text,
  p_payment_status text,
  p_notes          text,
  p_items          jsonb
) returns uuid language plpgsql security definer as $$
declare
  v_sale_id uuid;
  v_item    jsonb;
  v_stock   integer;
  v_total   numeric(12,2) := 0;
begin
  insert into sales (customer_id, sale_date, channel, payment_status, notes)
  values (p_customer_id, p_sale_date, p_channel, p_payment_status, p_notes)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select stock into v_stock
      from soaps
     where id = (v_item->>'soap_id')::uuid
     for update;

    if v_stock is null then
      raise exception 'soap_not_found:%', v_item->>'soap_id';
    end if;
    if v_stock < (v_item->>'quantity')::int then
      raise exception 'insufficient_stock:%', v_item->>'soap_id';
    end if;

    update soaps
       set stock = stock - (v_item->>'quantity')::int,
           updated_at = now()
     where id = (v_item->>'soap_id')::uuid;

    insert into sale_items (sale_id, soap_id, quantity, unit_price)
    values (
      v_sale_id,
      (v_item->>'soap_id')::uuid,
      (v_item->>'quantity')::int,
      (v_item->>'unit_price')::numeric
    );

    v_total := v_total + ((v_item->>'quantity')::int * (v_item->>'unit_price')::numeric);
  end loop;

  update sales set total = v_total where id = v_sale_id;
  return v_sale_id;
end;
$$;

grant execute on function create_sale to anon;

-- Restore stock and delete a sale (cascades sale_items)
create or replace function delete_sale(p_sale_id uuid) returns void language plpgsql security definer as $$
begin
  update soaps s
     set stock = s.stock + si.quantity,
         updated_at = now()
    from sale_items si
   where si.sale_id = p_sale_id and si.soap_id = s.id;

  delete from sales where id = p_sale_id;
end;
$$;

grant execute on function delete_sale to anon;

-- Manual stock adjustment with audit log
create or replace function adjust_stock(
  p_soap_id uuid,
  p_delta   int,
  p_reason  text
) returns void language plpgsql security definer as $$
begin
  update soaps
     set stock = stock + p_delta,
         updated_at = now()
   where id = p_soap_id;

  if not found then
    raise exception 'soap_not_found:%', p_soap_id;
  end if;

  insert into stock_adjustments (soap_id, delta, reason)
  values (p_soap_id, p_delta, p_reason);
end;
$$;

grant execute on function adjust_stock to anon;

-- Find or create a customer by normalized phone
create or replace function find_or_create_customer(
  p_name  text,
  p_phone text,
  p_notes text default null
) returns uuid language plpgsql security definer as $$
declare
  v_id uuid;
begin
  select id into v_id from customers where phone = p_phone;
  if v_id is null then
    insert into customers (name, phone, notes)
    values (p_name, p_phone, p_notes)
    returning id into v_id;
  end if;
  return v_id;
end;
$$;

grant execute on function find_or_create_customer to anon;
