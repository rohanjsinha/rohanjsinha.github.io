# AGENTS.md — TrainNow (`rohanjsinha.github.io`)

Instructions automatically loaded by AI coding agents (Antigravity, Kilo Code CLI, etc.) working in this repository.

## Project Overview
- **Name:** TrainNow (`rohanjsinha.github.io`)
- **Stack:** React 19, Vite 8, TypeScript 7, MapLibre GL, Three.js
- **Key Commands:**
  - `npm run dev` — start local dev server (checks map setup first)
  - `npm run typecheck` — `tsc --noEmit`
  - `npm test` — `node --test tests/*.test.mjs`
  - `npm run build` — map check + typecheck + Vite build + asset check
  - `npm run check` — `npm test && npm run build`
  - `npm run format:check` — Prettier formatting check
- **Note:** `package.json` specifies `"node": ">=24"`. Check `node -v` if running scripts on older runtimes.

## Installed Workflows & Skills (`.agents/`)
- **Superpowers (Plan before Code):** Use `brainstorming`, `writing-plans`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, and `requesting-code-review` under `.agents/skills/`.
- **GSD (Plan → Execute → Verify):** For large features, break work into phases using `.agents/skills/planner`, `.agents/skills/executor`, and `.agents/skills/verifier`. Keep plans and state in `.gsd/` (templates in `.gsd/templates/`).
- **Ralph Loop:** For relentless fix-until-green tasks (tests, build, lint), use `.agents/skills/ralph-loop` and track progress in `.gsd/ralph-state.md`. Stop if blocked by missing credentials or after 3 identical failures.
- **CodeRabbit Review:** After meaningful code changes, review using `.agents/skills/coderabbit-review` or `.agents/skills/coderabbit-secure`. If the `coderabbit` CLI is installed and authenticated, run `coderabbit review --agent` and fix critical/major findings; ask before using `--use-credits`.
- **Awesome Skills Catalog:** 3,986 ready-made skills are cloned at `/home/antigravity/tools/agentic-awesome-skills/skills/` (kept outside `.agents/skills/` to avoid context bloat—copy only needed skills into `.agents/skills/`).
- **UI & Motion Skills (`.agents/skills/`):** `unslop`, `hallmark`, `hairline-create`, `hairline-adopt`, `transitions-dev`, `transitions-ds`, `transitions-polish`, and `transitions-ui-generation`. Motion tokens (`--duration-*`, `--ease-smooth-out`) are defined in `src/design.css`. Icons use `lucide-react` (already installed).

## Safety & Repository Rules
- Never commit secrets, `.env` files, API keys, or tokens.
- Never paste secrets or private credentials into free cloud model endpoints.
- Do not commit or push changes unless explicitly requested by the user.
- Keep diffs focused and preserve unrelated comments and formatting.
