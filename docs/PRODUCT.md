# Product brief — Moto Copilot

## Visión
Una aplicación móvil-first que funciona como copiloto de mantenimiento de motocicletas: ayuda al usuario a registrar kilometraje, entender qué mantenimiento se aproxima, guardar el historial y consultar información relevante de su moto.

## Problema
El mantenimiento suele depender de memoria, notas dispersas o recordatorios manuales. La aplicación centraliza la información y transforma kilometraje + intervalos + historial en una vista comprensible de próximos vencimientos.

## Usuarios
- Usuario propietario de una motocicleta.
- En la primera versión se asume un usuario autenticado que gestiona su propia información.
- Soporte para múltiples motocicletas por usuario: PENDIENTE DE CONFIRMAR. El modelo inicial no debe cerrarse hasta resolverlo.

## Capacidades descritas en el brief original
- Registro e inicio de sesión con email/password.
- Crear y configurar una motocicleta.
- Registrar kilometraje.
- Definir intervalos de mantenimiento.
- Calcular próximos vencimientos y urgencia.
- Mostrar un MotoScore.
- Registrar mantenimientos realizados.
- Consultar historial tipo timeline.
- Editar datos de la moto y reglas de mantenimiento.
- Mostrar estados vacíos, skeletons y errores.
- Instalar la aplicación como PWA.
- Fase posterior: recordatorios por email mediante cron + Resend.

## Navegación prevista
La documentación original menciona Home, Historial/Registro, Mi Moto y Ajustes. La navegación exacta y la agrupación de Historial y Registro deben confirmarse antes del UI final.

## Fuera de alcance hasta confirmación
- Tienda, carrito, red social, amigos, rankings, logros o gamificación.
- Seguimiento GPS, rutas o navegación.
- Diagnóstico mecánico automatizado.
- Integración con talleres, aseguradoras, SOAT o entidades externas.
- Gestión de pagos o suscripciones.
- Soporte multiusuario para una misma moto.

## Principios de producto
1. El usuario debe entender qué necesita atención y por qué.
2. Los cálculos deben ser explicables; no mostrar un score opaco.
3. Registrar kilometraje o mantenimiento debe requerir pocos pasos.
4. Nunca presentar datos estimados como datos confirmados.
5. Los datos del usuario deben permanecer privados.
6. La experiencia principal debe estar optimizada para móvil.

## Métrica de éxito inicial
PENDIENTE DE DEFINIR. Posibles métricas para validar con el propietario del producto: completar onboarding, registrar primer kilometraje, registrar primer mantenimiento y volver a consultar próximos vencimientos.
