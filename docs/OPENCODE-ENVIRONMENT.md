# Entorno OpenCode — Moto Copilot

## Estado
Este documento describe el entorno aprobado para Moto Copilot. La conexión a Supabase está diferida; no se usan credenciales reales ni service role en el cliente.

## Versiones y herramientas
- OpenCode runtime: `1.19.6`.
- Node: `v22.20.0`.
- npm: `10.9.3`.
- Package manager: npm.
- `pnpm` y `yarn`: no instalados.
- Git: `2.47.1.windows.1`; el workspace inicial no era repositorio Git.
- Plugin Impeccable instalado: `@auron-labs/opencode-impeccable@0.5.0`.
- Dependencia local `@opencode-ai/plugin`: `1.19.6`.
- Configuración global externa: `C:\Users\danie\.config\opencode\opencode.jsonc`; no modificada por este proyecto.

## Auditoría de dependencias de OpenCode
- `npm audit fix` se ejecutó en `.opencode/` sin `--force`.
- Persisten 4 avisos `high` heredados de `@opencode-ai/plugin@1.19.6`: `effect@4.0.0-beta.83`, `toml@4.3.0` y `zod@4.1.8`.
- `npm audit` solo ofrece corrección mediante downgrade breaking a `@opencode-ai/plugin@1.4.3`; no se aplicó para no romper la compatibilidad con el runtime `1.19.6`.
- `opencode debug config` sigue pasando después de `npm audit fix`.
- El árbol de dependencias del app raíz reporta `0 vulnerabilities`.
- Existe un aviso `EBADENGINE` de `ini@7.0.0` en el árbol de `.opencode/` porque solicita Node `>=22.22.2`; el entorno usa Node `v22.20.0` y la configuración carga correctamente.

## Configuración vigente
- Archivo de configuración del proyecto: `.opencode/opencode.json`.
- Schema: `https://opencode.ai/config.json`.
- Campos vigentes usados: `model`, `default_agent`, `timezone`, `plugins`, `agents`, `mcp.servers`.
- Permisos: `permissions`/`policies` pertenecen al schema V2 y OpenCode `1.19.6` los rechaza; se usa `permission` V1 por compatibilidad con el runtime instalado.
- Campos deprecated evitados: `plugin`, `agent`, `command`, `provider`.

## Agentes
- `build`, `plan`, `general` y `explore`: `opencode/big-pickle`.
- `architect`, `frontend`, `backend`, `database` y `reviewer`: `opencode/big-pickle`.
- `qa`: `opencode/beam-free` para logs y salidas extensas.
- Revisión de PNG de referencia: modelo con visión `opencode/nemotron-3.5-super-vl-free`, solo bajo petición explícita.
- No crear agente `security` ni `designer`.

## MCP
- Context7: habilitado en `mcp.servers.context7`, URL `https://mcp.context7.com/mcp`.
- Supabase MCP: diferido hasta tener `project_ref` de DEV; configuración futura con `read_only=true`.
- GitHub MCP: diferido.
- Playwright MCP: diferido; riesgo adicional por `browser_run_code_unsafe`.

## Skills conservadas
- `customize-opencode`, `animate`, `apple-design`, `ask-sonner`, `emil-design-eng`, `improve-animations`, `pick-ui-library`, `review-animations`, `find-skills`.

## Skills no usadas por este proyecto
- `animate-expo`, `animation-vocabulary`, `write-swift`, `find-animation-opportunities`, `prototype`.

## Flujo obligatorio
1. PLAN.
2. APROBACIÓN.
3. BUILD.
4. QA.
5. REVIEW.

## Reglas de ejecución
- No crear UI de producto antes de completar infraestructura, dominio puro y tests.
- No ejecutar migraciones en PROD.
- No conectar Supabase sin credenciales DEV autorizadas.
- No usar `any`, casts encubiertos ni desactivar reglas de lint/typecheck.
- No exponer secretos ni service role al cliente.
- Toda operación sensible a producción o borrado debe pedir aprobación explícita.
