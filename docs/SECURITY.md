# Seguridad y privacidad

## Principios
- Denegar por defecto.
- Autenticar y autorizar en servidor.
- RLS como frontera de seguridad de datos.
- Validar entradas en el servidor.
- Minimizar datos expuestos al cliente.
- No registrar secretos ni datos sensibles innecesarios.

## Supabase
- Activar RLS en tablas privadas.
- Políticas de SELECT/INSERT/UPDATE/DELETE específicas.
- Comprobar propiedad de la moto en tablas hijas.
- Probar aislamiento entre usuarios.
- `anon`/publishable key puede estar en cliente según la arquitectura Supabase; service role nunca.
- Secretos solo en variables server-side.
- No confiar en `user_id`, `moto_id` ni roles proporcionados por el navegador sin autorización verificable.

## Next.js
- Proteger mutaciones con validación de sesión y autorización.
- Validar inputs con esquemas.
- No asumir que layouts, middleware/proxy o redirects sustituyen autorización.
- Evitar XSS: no renderizar HTML arbitrario.
- Revisar CSRF y patrones de Server Actions según documentación vigente.
- Rate limiting para endpoints sensibles si el riesgo lo requiere.

## Operación
- Separar proyectos/credenciales dev, staging y producción.
- Rotar secretos comprometidos.
- Revisar dependencias y vulnerabilidades.
- Definir backups y restauración antes de producción.
- Definir política de privacidad, retención y eliminación de datos.

## Pruebas mínimas
- Usuario A no puede leer ni alterar datos de usuario B.
- Usuario sin sesión no puede acceder a operaciones privadas.
- Usuario no puede modificar una moto ajena manipulando IDs.
- Service role no aparece en bundles ni variables públicas.
