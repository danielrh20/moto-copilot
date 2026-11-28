# Moto Copilot — OpenCode project brief

Este paquete convierte la idea inicial en un punto de partida de ingeniería para desarrollar una app móvil-first de gestión y mantenimiento de motocicletas.

## Cómo usarlo
1. Abre el repositorio con OpenCode.
2. Pide al agente que lea primero `AGENTS.md`, `docs/DECISIONS.md` y `docs/OPENCODE-ENVIRONMENT.md`.
3. Respeta el flujo PLAN → APROBACIÓN → BUILD → QA → REVIEW.
4. No permitas que implemente funcionalidades cuyo comportamiento esté marcado como pendiente.
5. No conectes Supabase hasta tener credenciales DEV; el SQL canónico ya está versionado en `supabase/migrations/`.

## Orden de lectura obligatorio
1. `AGENTS.md`
2. `docs/PRODUCT.md`
3. `docs/DECISIONS.md`
4. `docs/ARCHITECTURE.md`
5. `docs/DATABASE.md`
6. `docs/BUSINESS-LOGIC.md`
7. `docs/DESIGN-SYSTEM.md`
8. `docs/USER-FLOWS.md`
9. `docs/SECURITY.md`
10. `docs/TESTING.md`
11. `docs/ROADMAP.md`
12. `docs/OPENCODE-ENVIRONMENT.md`

## Estado
MVP funcional con Supabase real: autenticación, onboarding, Home, Historial, Mi Moto, estados de loading/empty/error y PWA instalable. El cierre actual es el deploy en Vercel con repositorio Git, variables públicas de Supabase y URLs de Auth configuradas.

## Verificación
Ejecutados tras el ensamblaje, los estados de resiliencia y la PWA:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Resultado: los cuatro comandos terminaron en verde con Next.js `16.4.6`, TypeScript estricto y Vitest `5.1.2` (39 tests). `npm run build` genera el service worker con `@serwist/turbopack`.

## Deploy en Vercel
- Framework Preset: `Next.js`; Root Directory: `./`; Build Command: `npm run build`; Install Command: `npm install`; Output Directory: `.next`.
- Variables de entorno: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Nunca configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel.
- Supabase Auth → URL Configuration: `Site URL` con la URL de producción y `Redirect URLs` con `http://localhost:3000/*`, `https://<proyecto>.vercel.app/*` y el dominio propio si aplica.
- No requiere `vercel.json`: la ruta `src/app/serwist/[path]/route.ts` emite `Service-Worker-Allowed: /`.
