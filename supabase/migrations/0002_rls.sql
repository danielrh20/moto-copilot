alter table public.maintenance_types enable row level security;
alter table public.motos enable row level security;
alter table public.maintenances enable row level security;
alter table public.km_records enable row level security;
alter table public.maintenance_logs enable row level security;

create policy maintenance_types_select_authenticated
on public.maintenance_types
for select to authenticated
using (auth.role() = 'authenticated');

create policy motos_select_own
on public.motos
for select to authenticated
using (auth.uid() = user_id);

create policy motos_insert_own
on public.motos
for insert to authenticated
with check (auth.uid() = user_id);

create policy motos_update_own
on public.motos
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy maintenances_select_own
on public.maintenances
for select to authenticated
using (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy maintenances_insert_own
on public.maintenances
for insert to authenticated
with check (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy maintenances_update_own
on public.maintenances
for update to authenticated
using (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
)
with check (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy km_records_select_own
on public.km_records
for select to authenticated
using (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy km_records_insert_own
on public.km_records
for insert to authenticated
with check (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy maintenance_logs_select_own
on public.maintenance_logs
for select to authenticated
using (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);

create policy maintenance_logs_insert_own
on public.maintenance_logs
for insert to authenticated
with check (
  moto_id in (
    select id
    from public.motos
    where user_id = auth.uid()
  )
);
