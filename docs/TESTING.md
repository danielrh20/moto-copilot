# Estrategia de calidad y testing

## Capas
1. Unit: funciones puras de dominio.
2. Integration: repositorios/casos de uso y Supabase en entorno de prueba.
3. E2E: flujos críticos en navegador con Playwright.
4. Visual/manual: revisión responsive, accesibilidad y estados UI.
5. Security: RLS y autorización entre usuarios.

## Unit tests
Cubrir:
- Cálculo de próximo mantenimiento.
- Umbrales de urgencia.
- MotoScore y datos incompletos.
- Promedio km/día.
- Fechas límite, años bisiestos y cambios de zona horaria.
- Lecturas de odómetro inconsistentes.

No escribir tests que solo repitan la implementación. Los casos esperados deben derivarse de reglas de negocio aprobadas.

## E2E mínimos
- Registro/login/logout.
- Ruta privada sin sesión.
- Onboarding de moto.
- Actualización de kilometraje.
- Registro de mantenimiento.
- Ver actualización en Home e Historial.
- Edición de intervalos.
- Errores de validación.
- Aislamiento de datos por usuario.

## Quality gates
Antes de dar una tarea por terminada, ejecutar los scripts disponibles:
- format/check
- lint
- typecheck
- unit tests
- integration tests relevantes
- e2e relevantes
- build

No inventar scripts: inspeccionar `package.json`. Si una verificación no se puede ejecutar, reportarlo claramente.

## Accesibilidad
- Navegación por teclado.
- Labels y nombres accesibles.
- Focus visible.
- Contraste suficiente.
- Estados no comunicados solo por color.
- Reduced motion.
