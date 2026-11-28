# Roadmap de implementación

La secuencia conserva los pasos del brief original, añade una Fase 0 de entorno, cierre de deploy y gates de calidad.

## Fase 0 — Entorno y decisiones
### Paso 0. Configuración del proyecto
- Cerrar decisiones de producto, SQL, agentes, modelos y MCP.
- Crear migraciones versionadas desde el SQL canónico con los ajustes obligatorios.
- Crear documentación de entorno en `docs/OPENCODE-ENVIRONMENT.md`.
- Configurar OpenCode con campos vigentes del schema.
- Criterio: entorno reproducible, sin conexión a DB real y sin UI de producto.

## Fase 1 — Cimientos
### Paso 1. Scaffolding
- Crear Next.js App Router + TypeScript + Tailwind con npm.
- Instalar dependencias confirmadas y estrictamente necesarias.
- Configurar Space Grotesk y tokens iniciales de `docs/DESIGN-SYSTEM.md`.
- Scripts de lint, typecheck y build.
- Crear `.env.example` y clientes Supabase SSR sin conectar a la DB.
- Criterio: `npm run lint`, `npm run typecheck` y `npm run build` en verde; estructura base lista.

### Paso 2. Supabase y tipos
- Revisar SQL canónico antes de crear migraciones.
- Aplicar migraciones `0001_initial_schema.sql` y `0002_rls.sql` solo en DEV.
- Generar o validar tipos desde el esquema real cuando exista conexión.
- Mantener `src/types/database.types.ts` estático hasta la conexión real.
- Probar RLS, trigger de odómetro, inmutabilidad y validación de flags.
- Criterio: migraciones reproducibles, tipos alineados y pruebas de aislamiento.

### Paso 3. Autenticación
- Clientes Supabase SSR/browser.
- Registro, login, logout y recuperación de contraseña cuando se confirmen.
- Protección de rutas y autorización de mutaciones.
- Criterio: sesión funcional y acceso privado correctamente protegido.

## Fase 2 — Lógica pura
### Paso 4. Cálculos
- Contratos y fórmulas ya aprobados en `docs/DECISIONS.md`.
- Implementar `calculateNextDue`, `getUrgency`, `calculateMotoScore` y `calculateAvgKmPerDay`.
- Tests unitarios de casos normales, límites, flags, datos incompletos y suelo del score.
- Criterio: reglas aprobadas y cobertura de casos relevantes.

### Paso 5. Capa de datos
- Repositorios/servicios tipados para motos, mantenimientos y km.
- Hooks solo donde React necesite consumir estado interactivo.
- Separar lectura server-side y mutaciones.
- Criterio: consultas y mutaciones autorizadas; actualización coherente de datos.

## Fase 3 — UI Kit
### Paso 6. Sistema de diseño
- Tokens, tipografía, componentes y estados.
- Ruta temporal `/ui-kit` solo en desarrollo o protegida.
- Criterio: revisión visual mobile/desktop y accesibilidad aprobadas.

### Paso 7. Layout
- Header y navegación inferior.
- Safe areas, navegación y estado activo.
- Criterio: navegación funcional entre destinos confirmados.

## Fase 4 — Ensamblaje
### Paso 8. Onboarding
- Crear moto y configurar intervalos.
- Criterio: nuevo usuario completa el flujo y llega al Home.

### Paso 9. Home
- Hero de mantenimiento prioritario.
- MotoScore con reglas aprobadas y suelo `0`.
- Quick actions y actualizar km.
- Criterio: datos reales y recálculo tras mutación.

### Paso 10. Historial y registro
- Registrar mantenimiento.
- Timeline de mantenimientos realizados.
- Criterio: registro persistido y proyecciones actualizadas.

### Paso 11. Mi moto y ajustes
- Datos de moto.
- Documentos/fechas solo según requisitos confirmados.
- Editar intervalos.
- Criterio: validaciones y persistencia correctas.

## Fase 5 — Cierre
### Paso 12. Estados y resiliencia
- Empty states, skeletons, errores y retry.
- Criterio: todas las pantallas cubren loading/empty/error/success.

### Paso 13. PWA y producción
- Manifest, iconos y service worker de caché estático.
- Sin offline real para escritura en V1.
- Entornos y variables Vercel.
- CI/CD, observabilidad, backups y checklist de release.
- Criterio: instalación probada y despliegue reproducible.

### Paso 14. Deploy en Vercel
- Repositorio Git inicial con `.gitignore` y secretos fuera del repo.
- GitHub conectado a Vercel y variables públicas de Supabase configuradas.
- Supabase Auth → URL Configuration con Site URL y Redirect URLs del deploy.
- Criterio: build final en verde y deploy reproducible sin rebote de login.

### Notificaciones — fase posterior
- Notificaciones in-app en V1.
- Push/email, cron/job y Resend en Fase 2.
- Criterio: no enviar duplicados y respetar preferencias del usuario.

## Definition of Done global
- Requisitos y criterios de aceptación cumplidos.
- Tipos estrictos y validación.
- Tests relevantes pasan.
- Lint/typecheck/build pasan.
- Seguridad revisada.
- Estados de UI cubiertos.
- Diff revisado.
- Documentación actualizada.
