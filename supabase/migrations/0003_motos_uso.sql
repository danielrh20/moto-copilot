alter table public.motos
  add column if not exists uso text
  check (uso in ('diario', 'fines_de_semana', 'ocasional'));
