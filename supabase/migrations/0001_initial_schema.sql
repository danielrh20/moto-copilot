create extension if not exists pgcrypto;

create table public.maintenance_types (
  id text primary key,
  nombre text not null,
  icono text,
  intervalo_km_default integer not null default 0 check (intervalo_km_default >= 0),
  intervalo_meses_default integer not null default 0 check (intervalo_meses_default >= 0),
  tiene_intervalo_km boolean not null default true,
  tiene_intervalo_tiempo boolean not null default true,
  constraint maintenance_types_km_flag_check check (
    (tiene_intervalo_km and intervalo_km_default > 0)
    or (not tiene_intervalo_km and intervalo_km_default = 0)
  ),
  constraint maintenance_types_time_flag_check check (
    (tiene_intervalo_tiempo and intervalo_meses_default > 0)
    or (not tiene_intervalo_tiempo and intervalo_meses_default = 0)
  )
);

create table public.motos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  marca text not null,
  modelo text not null,
  anio integer check (anio between 1900 and 2100),
  placa text,
  km_actual integer not null default 0 check (km_actual >= 0),
  km_updated_at timestamptz not null default now(),
  soat_expira date,
  tecno_expira date,
  created_at timestamptz not null default now(),
  constraint motos_one_per_user_key unique (user_id)
);

create table public.maintenances (
  id uuid primary key default gen_random_uuid(),
  moto_id uuid not null references public.motos(id) on delete cascade,
  tipo text not null references public.maintenance_types(id),
  intervalo_km integer check (intervalo_km is null or intervalo_km >= 0),
  intervalo_meses integer check (intervalo_meses is null or intervalo_meses >= 0),
  ultima_fecha date,
  ultimo_km integer check (ultimo_km is null or ultimo_km >= 0),
  activo boolean not null default true,
  constraint maintenances_moto_tipo_key unique (moto_id, tipo)
);

create table public.km_records (
  id uuid primary key default gen_random_uuid(),
  moto_id uuid not null references public.motos(id) on delete cascade,
  fecha date not null,
  km integer not null check (km >= 0),
  created_at timestamptz not null default now()
);

create table public.maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  moto_id uuid not null references public.motos(id) on delete cascade,
  tipo text not null references public.maintenance_types(id),
  fecha date not null,
  km integer not null check (km >= 0),
  costo numeric(10, 2) check (costo is null or costo >= 0),
  notas text,
  foto_url text,
  created_at timestamptz not null default now()
);

create index km_records_moto_fecha_idx on public.km_records (moto_id, fecha desc);
create index maintenances_moto_idx on public.maintenances (moto_id);
create index maintenance_logs_moto_fecha_idx on public.maintenance_logs (moto_id, fecha desc);

create or replace function public.validate_maintenance_intervals()
returns trigger
language plpgsql
as $$
declare
  flags record;
begin
  select tiene_intervalo_km, tiene_intervalo_tiempo
  into flags
  from public.maintenance_types
  where id = new.tipo;

  if not found then
    raise exception 'unknown maintenance type: %', new.tipo;
  end if;

  if flags.tiene_intervalo_km then
    if new.intervalo_km is null or new.intervalo_km <= 0 then
      raise exception 'intervalo_km must be positive for %', new.tipo;
    end if;
  elsif coalesce(new.intervalo_km, 0) <> 0 then
    raise exception 'intervalo_km must be zero or null for %', new.tipo;
  end if;

  if flags.tiene_intervalo_tiempo then
    if new.intervalo_meses is null or new.intervalo_meses <= 0 then
      raise exception 'intervalo_meses must be positive for %', new.tipo;
    end if;
  elsif coalesce(new.intervalo_meses, 0) <> 0 then
    raise exception 'intervalo_meses must be zero or null for %', new.tipo;
  end if;

  return new;
end;
$$;

create trigger maintenances_validate_intervals
before insert or update on public.maintenances
for each row execute function public.validate_maintenance_intervals();

create or replace function public.apply_km_record()
returns trigger
language plpgsql
as $$
begin
  perform 1
  from public.motos
  where id = new.moto_id
  for update;

  if exists (
    select 1
    from public.km_records
    where moto_id = new.moto_id
      and km >= new.km
  ) then
    raise exception 'km must be greater than the latest record for this moto';
  end if;

  update public.motos
  set km_actual = new.km,
      km_updated_at = now()
  where id = new.moto_id;

  return new;
end;
$$;

create trigger km_records_apply
before insert on public.km_records
for each row execute function public.apply_km_record();

create or replace function public.reject_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception '% rows are immutable', tg_table_name;
end;
$$;

create trigger km_records_immutable
before update or delete on public.km_records
for each row execute function public.reject_mutation();

create trigger maintenance_logs_immutable
before update or delete on public.maintenance_logs
for each row execute function public.reject_mutation();

create or replace function public.sync_maintenance_state_from_log()
returns trigger
language plpgsql
as $$
begin
  update public.maintenances
  set ultima_fecha = new.fecha,
      ultimo_km = new.km
  where moto_id = new.moto_id
    and tipo = new.tipo;

  return new;
end;
$$;

create trigger maintenance_logs_sync_state
after insert on public.maintenance_logs
for each row execute function public.sync_maintenance_state_from_log();

insert into public.maintenance_types (
  id,
  nombre,
  icono,
  intervalo_km_default,
  intervalo_meses_default,
  tiene_intervalo_km,
  tiene_intervalo_tiempo
)
values
  ('aceite', 'Aceite', 'droplet', 3000, 6, true, true),
  ('frenos', 'Pastillas de freno', 'disc', 10000, 0, true, false),
  ('llantas', 'Llantas', 'circle', 15000, 60, true, true),
  ('cadena', 'Cadena', 'link', 1000, 0, true, false),
  ('filtro', 'Filtro de aire', 'wind', 8000, 12, true, true),
  ('bateria', 'Batería', 'battery', 0, 24, false, true);
