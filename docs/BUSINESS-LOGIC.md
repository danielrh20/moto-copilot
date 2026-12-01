# Dominio y reglas de mantenimiento

## Principio
Las reglas de mantenimiento viven en funciones puras independientes de React, Next.js y Supabase. La capa de UI solo presenta resultados; la capa de datos solo obtiene y persiste entradas/salidas.

La implementación está en `src/domain/maintenance/` y las pruebas unitarias en `src/domain/__tests__/maintenance.test.ts`.

## Contratos implementados

### `calculateNextDue`
- Entradas: `referenceDate`, `currentKm`, `lastDoneAt`, `lastDoneKm`, `intervalKm`, `intervalMonths`, `averageKmPerDay`, `tieneIntervaloKm`, `tieneIntervaloTiempo`.
- Respeta los flags del catálogo:
  - Si `tieneIntervaloKm` es `true`, `intervalKm` debe ser entero positivo y `averageKmPerDay` debe ser finito y positivo.
  - Si `tieneIntervaloKm` es `false`, `intervalKm` debe ser `null` o `0`.
  - Si `tieneIntervaloTiempo` es `true`, `intervalMonths` debe ser entero positivo.
  - Si `tieneIntervaloTiempo` es `false`, `intervalMonths` debe ser `null` o `0`.
  - Si ambos flags son `false`, se lanza `DomainValidationError("insufficient_data")`.
- Fecha por km: `kmRemaining = max(0, lastDoneKm + intervalKm - currentKm)` y proyección desde `referenceDate` con `ceil(kmRemaining / averageKmPerDay)` días. Si el objetivo ya se alcanzó, la fecha es `referenceDate`.
- Fecha por tiempo: `addMonths(lastDoneAt, intervalMonths)`, con ajuste al último día del mes cuando corresponda.
- `dueDate` es la menor entre las fechas activas. Las dimensiones inactivas se devuelven como `null`.
- La salida incluye `isOverdue`, `daysRemaining`, `kmRemaining` y `urgencyLevel` (`ok`, `soon`, `urgent`, `overdue`). `urgency` se mantiene como alias retrocompatible del estado en español.
- Valida que `lastDoneKm <= currentKm` y que ambos kilometrajes sean enteros no negativos.

### `getAlertDays`
- Documentos (SOAT/Tecnomecánica): avisos a los `30`, `15`, `7` y `1` días.
- Mantenimientos: avisos a los `7`, `3` y `1` días.
- Es una función pura; la evaluación de notificaciones consume estos umbrales.

### `getUrgency`
- `vencido`: `daysRemaining < 0`.
- `urgente`: `daysRemaining <= 7` o `kmRemaining <= 100`.
- `proximo`: `daysRemaining <= 30`.
- `ok`: resto.
- `kmRemaining` puede ser `null` para intervalos solo por tiempo; valores negativos o no enteros se rechazan.

### `calculateMotoScore`
- Escala `0–100`, base `100`.
- `-10` por mantenimiento `vencido`.
- `-5` por mantenimiento `urgente`.
- `proximo` y `ok` no descuentan.
- Resultado limitado por el floor `0`.
- `deductedPoints` es la diferencia real entre la base y el score final.

### `calculateAvgKmPerDay`
- Ventana fija de `30` días inclusive, contando `referenceDate`.
- Mínimo de `2` lecturas dentro de la ventana.
- Las lecturas se ordenan por timestamp ISO; se rechazan fechas futuras respecto a `referenceDate`.
- El odómetro debe aumentar estrictamente; duplicados o descensos lanzan `DomainValidationError("invalid_km")`.
- Resultado: `(kmFinal - kmInicial) / días entre fechas`, sin redondeo implícito.

## Errores de dominio
`DomainValidationError` expone un `code` tipado:

- `invalid_date`: fechas o timestamps ISO inválidos.
- `invalid_km`: kilometrajes negativos, no enteros, no crecientes o incoherentes.
- `invalid_interval`: intervalos ausentes, no positivos o presentes cuando el flag está desactivado.
- `insufficient_data`: datos incompletos o reglas sin dimensión activa.
- `invalid_status`: estado de urgencia desconocido al calcular el score.

## Reglas generales
- Fechas y cálculos temporales son deterministas; la fecha de referencia siempre se pasa como parámetro.
- No se depende de `new Date()` implícito dentro de las funciones puras.
- Unidades explícitas: km, días y fechas ISO `YYYY-MM-DD`.
- Los datos incompletos lanzan errores de dominio en lugar de devolver `NaN` o valores engañosos.
- Las funciones son puras y no acceden a React, Next.js, Supabase ni a reloj global.
