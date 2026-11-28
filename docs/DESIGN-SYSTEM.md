# Design system — dirección visual inicial

## Nivel de certeza
Las imágenes compartidas son referencias de dirección visual, no pantallas definitivas ni un diseño cerrado. La referencia de app de bicicleta aporta el uso de verde neón sobre negro y un producto visual protagonista. La referencia de dashboard aporta una composición móvil oscura con tarjetas compactas y widgets. La referencia de navegación aporta una barra inferior flotante con elemento activo elevado. La ilustración anatómica no representa el dominio de motocicletas y no debe copiarse literalmente.

## Dirección
- Mobile-first, premium, deportiva/tecnológica y minimalista.
- Fondo casi negro.
- Verde lima/neón como acento funcional.
- Superficies carbón ligeramente diferenciadas.
- Bordes finos y discretos.
- Radios generosos, pero consistentes.
- Tipografía Space Grotesk.
- Iconografía lineal consistente (Lucide).
- Uso selectivo de imágenes reales de motocicletas/componentes; no llenar todas las tarjetas con imágenes.

## Tokens iniciales
Los siguientes valores son semillas y deben validarse visualmente:
```css
:root {
  --background: #0A0A0A;
  --foreground: #F5F5F5;
  --surface: #171918;
  --surface-raised: #202321;
  --border: #343936;
  --muted: #929894;
  --accent: #C1EB1D;
  --accent-foreground: #101300;
  --danger: #FF5D5D;
  --warning: #F5B942;
  --success: #9BD94A;
}
```
No aplicar el verde lima a párrafos largos ni a elementos que no sean interactivos o prioritarios. Verificar contraste WCAG.

## Tipografía
- Space Grotesk para identidad y UI, cargada mediante `next/font/google` o una fuente local según disponibilidad/licencia y requisitos de build.
- Definir escala tipográfica y pesos reales disponibles.
- No usar muchos pesos ni tamaños arbitrarios.

## Componentes previstos
- `GlassCard`: superficie elevada con transparencia/blur sutil; fallback sólido legible.
- `PillButton`: botón primario/secundario/destructivo con estados.
- `ProgressRing`: progreso con valor accesible y alternativa textual.
- `BigInput`: campo táctil con label, hint, error y focus.
- `Badge`: estado semántico (al día, próximo, vencido).
- `Toggle`: control accesible.
- `BottomNav`: navegación inferior fija/flotante, con área segura.
- `Header`: título, acción contextual y navegación coherente.

## Navegación inferior
La imagen compartida muestra un dock redondeado, oscuro, flotante y un destino activo elevado en un círculo. Es una referencia de interacción, no se debe copiar el texto Home/Search/Cart/Profile. Los destinos confirmados del layout son Inicio, Historial, Mi moto y Ajustes; sigue pendiente definir si Registro será acción contextual o pestaña independiente.

## Motion
- Transiciones breves y funcionales.
- Animar feedback, apertura de modales, cambios de estado y progreso cuando ayude a entender.
- Evitar animación constante, parallax innecesario y exceso de blur.
- Respetar `prefers-reduced-motion`.
- No animar números de forma que oculten el valor real o dificulten lectura.

## Responsive
- Prioridad: viewport móvil.
- Adaptar a tablet y desktop sin estirar el layout móvil.
- Considerar safe areas de iOS y navegación del navegador.
- Targets táctiles adecuados.
- Probar al menos tamaños pequeños, medianos y grandes.

## Criterio de aprobación
No declarar el UI Kit aprobado sin revisar `/ui-kit` en móvil y desktop, estados interactivos, contraste, teclado, reduced motion y consistencia de componentes.
