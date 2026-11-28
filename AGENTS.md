# Instrucciones permanentes para agentes — Moto Copilot

## Misión
Construir una aplicación web móvil-first, instalable como PWA, para ayudar a una persona a controlar el estado y mantenimiento de su motocicleta. La calidad objetivo es de producto de producción: segura, accesible, testeable, mantenible y visualmente consistente.

## Antes de actuar
- Lee `README.md` y todos los documentos de `docs/` relevantes para la tarea.
- Revisa el estado real del repositorio, package manager, versiones, scripts y convenciones antes de modificar.
- Identifica requisitos confirmados, decisiones pendientes y supuestos.
- Si una decisión pendiente bloquea una implementación correcta, pregunta; no la inventes.
- Presenta un plan breve para cambios transversales o de arquitectura.

## Reglas de ingeniería
- TypeScript estricto. No introducir `any`; si una librería externa lo obliga, encapsularlo y justificarlo.
- No desactivar reglas de ESLint, TypeScript, tests o seguridad para hacer pasar una implementación.
- No duplicar lógica de negocio en componentes, hooks, server actions o consultas.
- Las funciones de cálculo deben ser puras, deterministas y testeadas.
- Validar datos en límites de confianza: formularios, Server Actions/Route Handlers y base de datos.
- Preferir componentes pequeños, composables y tipados; evitar abstracciones prematuras.
- Mantener separación clara entre UI, dominio, acceso a datos y proveedores externos.
- No exponer `SUPABASE_SERVICE_ROLE_KEY` ni secretos al cliente.
- No asumir que ocultar una ruta equivale a autorización. La autorización real debe existir en servidor y RLS.
- Toda modificación de esquema debe ser una migración versionada y revisable.
- No modificar datos reales ni ejecutar migraciones destructivas sin autorización explícita.
- No agregar dependencias sin explicar por qué son necesarias y verificar compatibilidad con las versiones existentes.

## Flujo de trabajo obligatorio
1. Explorar el código y la documentación.
2. Definir criterios de aceptación.
3. Implementar el cambio mínimo completo.
4. Ejecutar formato/lint, typecheck, tests y build aplicables.
5. Revisar el diff y buscar regresiones, riesgos de seguridad y cambios fuera de alcance.
6. Informar qué se hizo, qué comandos se ejecutaron y qué quedó pendiente.

## UI y diseño
- Usa `docs/DESIGN-SYSTEM.md` como fuente de verdad.
- Mobile-first. No convertir el diseño móvil en una versión desktop estirada.
- No inventar pantallas, métricas, gamificación ni funcionalidades no especificadas.
- Mantener la estética dark + lime, con jerarquía tipográfica clara y superficies discretas.
- Las imágenes de referencia son inspiración visual, no una especificación literal de contenido.
- Respetar estados loading, empty, error, success, disabled y focus.
- Animaciones funcionales y sutiles; respetar `prefers-reduced-motion`.
- No sacrificar contraste, accesibilidad o legibilidad por efectos glassmorphism.

## Datos y seguridad
- Toda consulta de datos de usuario debe estar acotada por identidad y protegida por RLS.
- Diseñar y probar políticas RLS por tabla.
- No confiar en IDs enviados por el navegador.
- Validar propiedad de la moto en operaciones que creen/editen mantenimientos y kilometrajes.
- Evitar devolver datos sensibles o columnas innecesarias al cliente.
- Registrar errores sin incluir tokens, contraseñas ni secretos.

## Git y colaboración
- No hacer `git push`, deploy, cambios de producción ni commits destructivos sin autorización.
- No reescribir historial compartido.
- Mantener cambios enfocados y revisar `git diff`.
- Si se usan subagentes, asignarles tareas delimitadas y evitar que editen simultáneamente los mismos archivos.

## Criterio de finalización
Una tarea no está terminada solo porque “se ve bien” o compila. Debe cumplir sus criterios de aceptación, manejar errores y estados vacíos, pasar las verificaciones pertinentes y dejar documentación actualizada.
