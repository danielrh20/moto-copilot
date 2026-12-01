# Base de datos — Supabase / PostgreSQL

## Estado
El SQL canónico está versionado en `supabase/migrations/0001_initial_schema.sql` y `0002_rls.sql`. La Fase 1 añade `0003_motos_uso.sql`, que agrega `motos.uso` con `CHECK ('diario', 'fines_de_semana', 'ocasional')`.

## Entidades
- `motos`: motocicletas del usuario. Incluye `uso` opcional con valores `diario`, `fines_de_semana` u `ocasional`.
- `maintenances`: reglas/intervalos de mantenimiento configurados para una moto.
- `km_records`: registros de odómetro.
- `maintenance_logs`: mantenimientos efectivamente realizados.
- `maintenance_types`: catálogo fijo de seis tipos de mantenimiento.

## Requisitos de diseño
- Definir PK, FK, `NOT NULL`, `CHECK`, índices y timestamps.
- Definir si se usa `auth.users.id` como propietario y cómo se propaga `user_id`.
- Evitar duplicar información derivable si puede calcularse de forma segura.
- Definir borrado lógico o cascadas conscientemente.
- Guardar fechas con tipos adecuados y documentar zona horaria.
- Definir reglas para evitar kilometrajes imposibles o inconsistentes.
- Indexar columnas usadas en filtros y joins.
- Crear migraciones SQL versionadas; no depender solo de cambios manuales en dashboard.
- Mantener seed de catálogo separado de migraciones estructurales cuando sea apropiado.

## RLS
RLS debe estar habilitado en todas las tablas con datos privados.
- Un usuario solo puede leer y modificar sus propias motos.
- Las reglas dependientes de moto deben comprobar propiedad de la moto mediante relación segura.
- No confiar en `user_id` enviado por el cliente.
- Catálogo público de solo lectura, si el producto decide que sea global.
- Probar explícitamente acceso cruzado entre dos usuarios.

## Entregables antes de conectar UI
1. SQL revisado.
2. Migraciones reproducibles.
3. Políticas RLS probadas.
4. Tipos TypeScript generados.
5. Seed de desarrollo no sensible.
6. Pruebas de permisos y restricciones.

## No hacer
- No inventar columnas.
- No inferir que `maintenances` significa reglas o eventos sin validar.
- No crear datos reales de ejemplo.
- No usar service role en el navegador.
