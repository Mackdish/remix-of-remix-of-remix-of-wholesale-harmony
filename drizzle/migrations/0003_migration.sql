create or replace function public.has_any_role(_user_id uuid, _roles app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = any(_roles));
$$;

drop policy if exists "sales read" on public.sales;
create policy "sales read" on public.sales for select to authenticated
using (cashier_id = auth.uid() or public.has_any_role(auth.uid(), array['admin','manager','accountant']::app_role[]));

drop policy if exists "sale_items read" on public.sale_items;
create policy "sale_items read" on public.sale_items for select to authenticated
using (exists (select 1 from public.sales s where s.id = sale_id));

drop policy if exists "expenses read" on public.expenses;
create policy "expenses read" on public.expenses for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant']::app_role[]));

drop policy if exists "payments read" on public.payments;
create policy "payments read" on public.payments for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant']::app_role[]));

drop policy if exists "purchases read" on public.purchases;
create policy "purchases read" on public.purchases for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','storekeeper']::app_role[]));

drop policy if exists "purchase_items read" on public.purchase_items;
create policy "purchase_items read" on public.purchase_items for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','storekeeper']::app_role[]));

drop policy if exists "suppliers read" on public.suppliers;
create policy "suppliers read" on public.suppliers for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','storekeeper']::app_role[]));

drop policy if exists "customers read" on public.customers;
create policy "customers read" on public.customers for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','cashier']::app_role[]));

drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','cashier','storekeeper']::app_role[]));

drop policy if exists "stock_movements read" on public.stock_movements;
create policy "stock_movements read" on public.stock_movements for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','storekeeper']::app_role[]));

drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select to authenticated
using (public.has_any_role(auth.uid(), array['admin','manager','accountant','cashier','storekeeper']::app_role[]));

drop policy if exists "profiles readable by authenticated" on public.profiles;
create policy "profiles readable by self or managers" on public.profiles for select to authenticated
using (id = auth.uid() or public.has_any_role(auth.uid(), array['admin','manager']::app_role[]));

drop policy if exists "audit insert" on public.audit_log;
create policy "audit insert" on public.audit_log for insert to authenticated
with check (user_id = auth.uid());