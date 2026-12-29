-- Till, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists till;
grant usage on schema till to authenticated, service_role;

-- Money is in cents everywhere.
create table till.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  price integer not null check (price between 0 and 10000000),
  category text not null check (char_length(category) between 1 and 30),
  picture text not null default 'cup' check (picture in ('orange', 'mango', 'kiwi', 'berry', 'banana', 'melon', 'cup', 'cookie', 'bread')),
  is_out boolean not null default false,
  created_at timestamptz not null default clock_timestamp()
);
create table till.sales (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  number integer generated always as identity (start with 301),
  subtotal integer not null check (subtotal >= 0),
  -- In percent.
  discount smallint not null default 0 check (discount between 0 and 100),
  total integer not null check (total between 0 and subtotal),
  paid_with text not null check (paid_with in ('cash', 'card')),
  -- The cash that was handed over.
  given integer check (given >= total),
  sold_at timestamptz not null default clock_timestamp(),
  refunded_at timestamptz,
  check ((paid_with = 'cash') = (given is not null)),
  unique (owner_id, id)
);
-- With the name and the price it had then: changing a product changes no receipt.
create table till.sale_lines (
  sale_id uuid not null,
  owner_id uuid not null,
  line smallint not null,
  name text not null,
  price integer not null,
  quantity smallint not null check (quantity between 1 and 99),
  primary key (sale_id, line),
  foreign key (owner_id, sale_id) references till.sales (owner_id, id) on delete cascade
);
-- The drawer, counted at the end of the day.
create table till.closings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  expected integer not null,
  counted integer not null check (counted >= 0),
  -- What stays in the drawer for tomorrow.
  kept integer not null check (kept >= 0),
  closed_at timestamptz not null default clock_timestamp(),
  check (kept <= counted)
);
create index products_owner_idx on till.products (owner_id, created_at);
create index sales_owner_idx on till.sales (owner_id, sold_at desc);
create index closings_owner_idx on till.closings (owner_id, closed_at desc);

alter table till.products enable row level security;
alter table till.sales enable row level security;
alter table till.sale_lines enable row level security;
alter table till.closings enable row level security;
grant select, delete, insert (name, price, category, picture), update (name, price, category, picture, is_out) on till.products to authenticated;
-- What was sold is only written by the functions below.
grant select on till.sales, till.sale_lines, till.closings to authenticated;
grant all on all tables in schema till to service_role;
create policy "People keep their products" on till.products for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "People see their sales" on till.sales for select to authenticated using (owner_id = (select auth.uid()));
create policy "People see what was in them" on till.sale_lines for select to authenticated using (owner_id = (select auth.uid()));
create policy "People see their closings" on till.closings for select to authenticated using (owner_id = (select auth.uid()));

-- Sells [{product, quantity}] at today's prices, which only the database knows for sure.
create function till.sell(lines jsonb, discount integer, paid_with text, given integer default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  sum_all integer;
  found_all integer;
  due integer;
  made uuid;
begin
  if jsonb_typeof(lines) <> 'array' or jsonb_array_length(lines) not between 1 and 60 then raise exception 'Nothing to sell' using errcode = '22023'; end if;
  select sum(p.price * l.quantity), count(*) into sum_all, found_all
  from jsonb_to_recordset(lines) l (product uuid, quantity integer) join till.products p on p.id = l.product and p.owner_id = me and not p.is_out;
  if found_all <> jsonb_array_length(lines) then raise exception 'Something is sold out' using errcode = '55000'; end if;
  due := round(sum_all * (100 - sell.discount) / 100.0);
  insert into till.sales (owner_id, subtotal, discount, total, paid_with, given)
  values (me, sum_all, sell.discount, due, sell.paid_with, case when sell.paid_with = 'cash' then coalesce(sell.given, due) end) returning id into made;
  insert into till.sale_lines (sale_id, owner_id, line, name, price, quantity)
  select made, me, l.n, p.name, p.price, (l.x->>'quantity')::integer from jsonb_array_elements(lines) with ordinality l (x, n) join till.products p on p.id = (l.x->>'product')::uuid;
  return made;
end $$;
create function till.refund(sale uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update till.sales set refunded_at = clock_timestamp() where id = sale and owner_id = (select auth.uid()) and refunded_at is null;
  if not found then raise exception 'Nothing to give back' using errcode = '55000'; end if;
end $$;
-- What should be in the drawer: what was left in it, what came in since, and less what was given back since.
create function till.in_drawer() returns integer
language sql stable security definer set search_path = '' as $$
  with last as (select c.kept, c.closed_at from till.closings c where c.owner_id = (select auth.uid()) order by c.closed_at desc limit 1),
  since as (select coalesce((select closed_at from last), '-infinity') as at)
  select (coalesce((select kept from last), 0)
    + coalesce((select sum(s.total) from till.sales s, since where s.owner_id = (select auth.uid()) and s.paid_with = 'cash' and s.sold_at > since.at), 0)
    - coalesce((select sum(s.total) from till.sales s, since where s.owner_id = (select auth.uid()) and s.paid_with = 'cash' and s.refunded_at > since.at), 0))::integer;
$$;
create function till.close_day(counted integer, kept integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  should_be integer := till.in_drawer();
begin
  insert into till.closings (owner_id, expected, counted, kept) values ((select auth.uid()), should_be, close_day.counted, close_day.kept);
  return close_day.counted - should_be;
end $$;

-- Sample data for someone trying the app without an account: a juice bar in the middle of its day. Once each.
create function till.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  is_ar boolean := language = 'ar';
  n integer;
  k integer;
  at_ timestamptz;
  made uuid;
  p till.products[];
  one till.products;
  quantity integer;
  due integer;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from till.products where owner_id = me) then return; end if;
  insert into till.products (owner_id, name, price, category, picture)
  select me, case when is_ar then ar else en end, price, case when is_ar then car else cen end, picture from (values
    (1, 'Orange juice', 'عصير برتقال', 350, 'Juices', 'عصائر', 'orange'), (2, 'Mango juice', 'عصير مانجو', 450, 'Juices', 'عصائر', 'mango'), (3, 'Kiwi and lime', 'كيوي وليمون', 420, 'Juices', 'عصائر', 'kiwi'),
    (4, 'Strawberry juice', 'عصير فراولة', 420, 'Juices', 'عصائر', 'berry'), (5, 'Banana shake', 'موز بالحليب', 480, 'Juices', 'عصائر', 'banana'), (6, 'Watermelon slush', 'بطيخ مثلج', 390, 'Juices', 'عصائر', 'melon'),
    (7, 'Espresso', 'إسبريسو', 220, 'Hot', 'ساخن', 'cup'), (8, 'Latte', 'لاتيه', 340, 'Hot', 'ساخن', 'cup'), (9, 'Mint tea', 'شاي بالنعناع', 180, 'Hot', 'ساخن', 'cup'),
    (10, 'Oat cookie', 'كوكيز شوفان', 210, 'To eat', 'للأكل', 'cookie'), (11, 'Cheese toast', 'توست جبن', 460, 'To eat', 'للأكل', 'bread'), (12, 'Fruit bowl', 'سلطة فواكه', 520, 'To eat', 'للأكل', 'kiwi')
  ) as v (o, en, ar, price, cen, car, picture) order by o;
  update till.products set is_out = true where owner_id = me and picture = 'bread';
  p := array(select x from till.products x where x.owner_id = me and not x.is_out order by x.created_at);
  for n in 1..64 loop
    -- Today's so far, and the three days before.
    at_ := case when n <= 22 then now() - make_interval(mins => n * 17 + (n * n) % 11) else date_trunc('day', now()) - make_interval(days => (n - 23) / 14) + make_interval(hours => 8 - 24, mins => ((n - 23) % 14) * 47) end;
    insert into till.sales (owner_id, subtotal, total, paid_with, given, sold_at) values (me, 0, 0, case when n % 5 < 3 then 'card' else 'cash' end, case when n % 5 < 3 then null else 0 end, at_) returning id into made;
    due := 0;
    for k in 1..1 + (n * 7) % 3 loop
      one := p[1 + (n * 5 + k * k * 3) % array_length(p, 1)];
      quantity := 1 + (n + k) % 2;
      insert into till.sale_lines (sale_id, owner_id, line, name, price, quantity) values (made, me, k, one.name, one.price, quantity);
      due := due + one.price * quantity;
    end loop;
    update till.sales s set subtotal = due, total = due, given = case when s.paid_with = 'cash' then (due + 499) / 500 * 500 end where s.id = made;
  end loop;
  insert into till.closings (owner_id, expected, counted, kept, closed_at) values (me, 11240, 11190, 5000, date_trunc('day', now()) - interval '1 hour');
end $$;

revoke execute on all functions in schema till from public;
grant execute on function till.sell, till.refund, till.in_drawer, till.close_day, till.fill_demo to authenticated;
