-- Perfil básico del usuario (datos capturados en registro)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  apellido text,
  cedula text,
  telefono text,
  email text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy profiles_select_own
on public.profiles
for select to authenticated
using (auth.uid() = id);

create policy profiles_insert_own
on public.profiles
for insert to authenticated
with check (auth.uid() = id);

create policy profiles_update_own
on public.profiles
for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Datos de uso de la moto (alimentan proyección/algoritmo)
alter table public.motos
  add column if not exists km_promedio_dia integer check (km_promedio_dia is null or km_promedio_dia >= 0),
  add column if not exists tipo_recorrido text check (tipo_recorrido in ('ciudad', 'carretera', 'mixto')),
  add column if not exists guarda_en text check (guarda_en in ('garaje', 'intemperie')),
  add column if not exists dias_semana text check (dias_semana in ('1-2', '3-4', '5-7'));
