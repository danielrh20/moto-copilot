# Flujos de usuario

## Flujo 1 — Registro e inicio de sesión
1. Usuario abre la app.
2. Puede registrarse o iniciar sesión con email/password.
3. Se valida formulario en cliente y servidor.
4. Supabase Auth establece sesión.
5. Las rutas privadas verifican sesión.
6. RLS protege consultas y mutaciones.

## Flujo 2 — Onboarding de motocicleta
1. Usuario autenticado sin moto llega al onboarding.
2. Introduce los datos obligatorios de la moto.
3. Configura intervalos iniciales.
4. Se guardan datos con autorización del usuario.
5. Se dirige al Home.

Campos, validaciones y posibilidad de varias motos: pendientes en `DECISIONS.md`.

## Flujo 3 — Home
Debe comunicar:
- La motocicleta activa.
- El mantenimiento más urgente o una indicación de que no hay datos suficientes.
- Estado/resumen MotoScore, si se puede calcular.
- Acciones rápidas, al menos actualizar kilometraje.
- Próximos vencimientos.

No mostrar valores inventados o placeholders como si fueran datos reales.

Acceso (Fase 1, revisado): el splash de `/` resuelve sesión y moto. Sin sesión → `/onboarding`; sesión sin moto → `/onboarding`; sesión con moto → `/home`. El onboarding es visible sin sesión en pasos 1-3; el paso 4 pide registro/login si hace falta, guarda la moto y redirige a `/home`. `/login` queda para cierre de sesión o acceso directo a rutas protegidas; tras login, si ya hay moto va a `/home`, si no hay moto va a `/onboarding`.

## Flujo 4 — Actualizar kilometraje
1. Abrir formulario/modal.
2. Mostrar lectura actual.
3. Introducir nueva lectura y fecha si se permite fecha manual.
4. Validar coherencia con registros previos.
5. Guardar.
6. Recalcular proyecciones y actualizar la interfaz.
7. Mostrar confirmación o error recuperable.

## Flujo 5 — Registrar mantenimiento
1. Seleccionar tipo de mantenimiento del catálogo.
2. Introducir fecha y kilometraje realizado.
3. Añadir nota/costo/taller solo si esos campos se confirman.
4. Guardar registro.
5. Actualizar próximo vencimiento y timeline.
6. Mostrar confirmación.

## Flujo 6 — Historial
- Timeline cronológico.
- Estados vacíos útiles.
- Filtros solo si se definen requisitos.
- Diferenciar mantenimientos realizados de próximos mantenimientos.

## Flujo 7 — Mi moto y ajustes
- Ver y editar datos confirmados.
- Consultar y modificar intervalos permitidos.
- Confirmación para acciones destructivas.
- Mostrar errores de validación cerca del campo.

## Flujos por definir
- Cambio entre varias motos.
- Recuperación de contraseña.
- Cierre de sesión.
- Borrado de cuenta y exportación de datos.
- Verificación de email.
- Manejo de sesión expirada.
- Reintentos y conectividad offline.
