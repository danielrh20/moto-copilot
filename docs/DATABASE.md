# Base de datos — Supabase / PostgreSQL

## Estado
El brief menciona tablas `motos`, `maintenances`, `km_records`, `maintenance_logs` y un catálogo, pero el SQL original no está incluido en este paquete. No crear migraciones definitivas hasta recibir y revisar ese SQL y resolver las preguntas de `DECISIONS.md`.

## Entidades mencionadas
- `motos`: motocicletas del usuario.
- `maintenances`: reglas/intervalos de mantenimiento configurados para una moto (interpretación provisional; confirmar).
- `km_records`: registros de odómetro.
- `maintenance_logs`: mantenimientos efectivamente realizados.
- Catálogo: lista de tipos de mantenimiento; nombre de tabla y gobernanza pendientes.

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
