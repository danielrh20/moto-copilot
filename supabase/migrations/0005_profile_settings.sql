-- Configuración de perfil de usuario
alter table public.profiles
  add column if not exists full_name text,
  add column if not exists notificaciones_activas boolean not null default true;

update public.profiles
set full_name = nullif(trim(concat_ws(' ', nombre, apellido)), '')
where full_name is null;
