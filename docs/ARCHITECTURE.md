# Arquitectura técnica

## Objetivo
Mantener límites claros entre presentación, casos de uso, dominio y persistencia. Evitar que componentes React conozcan detalles de Supabase o implementen reglas de negocio.

## Stack objetivo
- Next.js App Router.
- React y TypeScript en modo estricto.
- Tailwind CSS; seleccionar versión estable y configuración correspondiente al iniciar el repo.
- Supabase: PostgreSQL, Auth y `@supabase/ssr`.
- Validación de entradas: Zod (propuesta; confirmar al crear el proyecto).
- Tests unitarios: Vitest (propuesta).
- Tests end-to-end: Playwright (propuesta).
- PWA: manifest + estrategia de service worker elegida después de definir requisitos offline.
- Deploy: Vercel (propuesto por el brief original).

No fijar versiones de memoria. Consultar documentación oficial vigente al crear el proyecto, instalar versiones compatibles y guardar lockfile.

## Estructura propuesta
```text
src/
  app/
    (auth)/
      login/
      register/
    (app)/
      home/
      history/
      moto/
      usuario/
    onboarding/
    ui-kit/
    api/                 # solo si se necesitan Route Handlers
  components/
    ui/
    layout/
  features/
    auth/
    motorcycles/
    maintenance/
    mileage/
    dashboard/
  lib/
    supabase/
      client.ts
      server.ts
    utils/
  domain/
    maintenance/
      calculate.ts
      projection.ts
    motorcycle/
  types/
  styles/
tests/
  unit/
  integration/
  e2e/
supabase/
  migrations/
  seed.sql
```

Esta estructura es una guía inicial. Si el repositorio ya tiene convenciones razonables, no reestructurar por estética.

## Límites
- `domain/`: tipos y reglas puras; sin React, Next.js ni Supabase.
- `features/`: casos de uso y acceso a datos de cada dominio.
- `lib/supabase/`: creación de clientes SSR/browser y configuración del proveedor.
- `components/ui/`: componentes visuales reutilizables, sin lógica de negocio.
- `app/`: composición de rutas, layouts y límites de servidor/cliente.

## Server vs Client Components
- Preferir Server Components para lectura inicial y contenido que no requiere interacción.
- Usar Client Components solo cuando se necesiten estado, eventos, APIs del navegador o librerías cliente.
- No convertir páginas completas a Client Components por comodidad.
- Mutaciones mediante Server Actions o Route Handlers según el caso; validar y autorizar en servidor.
- Refrescar/revalidar datos de forma explícita después de mutaciones.

## Supabase SSR
- Crear clientes separados para browser y server con `@supabase/ssr`.
- Seguir la guía vigente de Supabase para Next.js y la versión de Next.js instalada.
- El archivo de interceptación de requests debe seguir la convención de la versión instalada (por ejemplo `proxy.ts` en Next.js 16; no copiar middleware antiguo sin verificar).
- La protección de rutas es UX; RLS y comprobaciones de autorización en servidor son la seguridad efectiva.

## Tipos
- Generar tipos desde el esquema real de Supabase y versionarlos en `src/types/db.ts` o ruta acordada.
- No escribir manualmente tipos que contradigan el esquema.
- Evitar `any`; no usar casts para ocultar incompatibilidades.
- Mantener tipos de dominio separados de tipos generados de persistencia cuando sus responsabilidades difieran.

## Estado y caché
- No añadir librerías de estado global hasta que exista una necesidad demostrada.
- Definir estrategia de caché/revalidación por caso de uso.
- Evitar duplicar la misma fuente de verdad entre estado local y servidor.
- Datos remotos de usuario con `swr` y claves compartidas en `src/hooks/cacheKeys.ts`.
- Ventana de frescura de 5 minutos mediante `dedupingInterval` (SWR no expone `staleTime`) y `revalidateOnFocus: false`; al remontar una pantalla se usa la caché sin volver a mostrar el skeleton.
- Tras una mutación, invalidar las claves afectadas con `mutate` para actualizar la caché local sin recargar.
