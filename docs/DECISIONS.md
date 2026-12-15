# Registro de decisiones y preguntas abiertas

Este archivo evita que los agentes conviertan suposiciones en requisitos.

## Decisiones confirmadas por el brief
- Framework: Next.js con App Router.
- Lenguaje: TypeScript.
- Estilos: Tailwind CSS.
- Backend y autenticación: Supabase.
- Iconos: lucide-react.
- Animaciones: `motion`.
- Utilidades de clases: `clsx` y `tailwind-merge`.
- Tipografía de marca: Space Grotesk.
- Paleta base incluye `#C1EB1D` y `#0A0A0A`.
- La experiencia visual será principalmente móvil.
- PWA prevista para producción, solo instalación en V1.
- Package manager: npm.
- Deploy objetivo: Vercel.

## Decisiones confirmadas por el propietario
1. Una cuenta gestiona una sola moto en V1; `motos.user_id` es único.
2. Campos de la moto: `marca`, `modelo`, `anio`, `placa`, `km_actual`; `anio` y `placa` quedan opcionales según el SQL canónico.
3. SOAT y Tecnomecánica se controlan como fechas de expiración: `soat_expira` y `tecno_expira`.
4. Catálogo fijo de 6 tipos: `aceite`, `frenos`, `llantas`, `cadena`, `filtro`, `bateria`; sin edición por usuario.
5. Los intervalos se definen por kilómetros, meses o ambos según `tiene_intervalo_km` y `tiene_intervalo_tiempo`.
6. El próximo vencimiento es el mínimo entre las dimensiones activas.
7. `calculateNextDue` respeta los flags del catálogo; si no hay dimensión activa, lanza `DomainValidationError`.
8. `getUrgency`: `vencido <0 días`; `urgente ≤7 días o ≤100 km`; `próximo ≤30 días`; resto `ok`.
9. `calculateMotoScore`: base `100`, `-10` por vencido, `-5` por urgente, suelo mínimo `0`.
10. `calculateAvgKmPerDay`: ventana de 30 días y mínimo 2 lecturas; con menos datos, lanza `DomainValidationError`.
11. Datos incompletos en funciones puras: lanzar `DomainValidationError`, sin `NaN` ni valores engañosos.
12. Odómetro solo avanza: un registro menor o igual al último es error; `km_actual` se actualiza por trigger desde `km_records`.
13. Se permiten múltiples mantenimientos en una misma fecha; `maintenance_logs` es inmutable.
14. `maintenances` representa estado actual; `maintenance_logs` representa historial inmutable.
15. Zona horaria: `America/Bogota` (UTC-5); formato local.
16. PWA V1: instalación standalone y caché estático; sin offline real para escritura.
17. Supabase: proyecto DEV separado de PROD; conexión diferida hasta recibir credenciales.
18. Notificaciones V1: solo in-app; push/email en Fase 2.
19. Marca provisional: `[Tu Nombre de App]`.
20. Privacidad: mayores de 18; sin datos sensibles.
21. SQL canónico recibido y aceptado con ajustes obligatorios: trigger de odómetro, RLS sin DELETE, `UNIQUE(user_id)`, inmutabilidad de logs y validación de flags.
22. Flujo de trabajo: PLAN → APROBACIÓN → BUILD → QA → REVIEW.
23. Agentes `frontend`, `backend` y `database` se crean en fase BUILD; `big-pickle` por defecto, `beam-free` para QA/logs y modelo con visión solo para revisar referencias PNG.
24. MCP: Context7 inmediato; Supabase MCP read-only cuando exista `project_ref` de DEV; GitHub y Playwright diferidos.
25. Flujo de acceso (Fase 1, revisado): splash `/` redirige a `/onboarding` si no hay sesión o si hay sesión sin moto; si hay sesión con moto, redirige a `/home`. `/onboarding` es público para capturar los 4 pasos; en el paso 4 se exige registro/login si no hay sesión y luego se guarda la moto. `/login` se usa para cierre de sesión o acceso directo a rutas protegidas. RLS y autorización server-side siguen siendo la seguridad efectiva.
26. La moto incorpora `uso` (`diario`, `fines_de_semana`, `ocasional`), columna opcional con `CHECK` en `0003_motos_uso.sql`; el onboarding exige la elección antes de insertar.
27. Navegación inferior definitiva de Fase 1: Home (`/home`), Historial (`/history`), Mi Moto (`/moto`) y Usuario (`/usuario`, antes `/settings`).
28. Datos remotos de cliente con `swr`: ventana de frescura de 5 minutos, sin revalidación al enfocar y mutaciones que invalidan claves concretas para evitar skeletons al navegar entre pestañas.

## Pendiente residual
- Nombre definitivo, logo y tono de marca.
- Texto legal de privacidad, retención y eliminación de datos.
- Definición de borrado de cuenta y exportación de datos.
- Reglas de recuperación de contraseña y verificación de email.
- Conexión real a Supabase DEV y pruebas RLS con dos usuarios.

## Política
- Si una respuesta afecta esquema de base de datos, seguridad, cálculos o navegación, detenerse y preguntar.
- Las decisiones temporales deben anotarse aquí con estado `PROPUESTA`, no presentarse como confirmadas.
- No crear UI de producto hasta completar infraestructura, dominio puro y tests.
