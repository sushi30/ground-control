# AGENTS.md

## Repo shape
- Vite + React + TypeScript app.
- App entry is `src/main.tsx` -> `src/App.tsx` -> `src/components/AppShell.tsx`.
- Protocol logic lives in `src/protocol-engine/`; sample protocol YAML lives in `src/protocols/`.

## Working rules
- Treat `.tasks/README.md` as the task order and MVP guardrails source of truth.
- Put plans in `.plans`.
- Tasks may reference a specific plan with a `plan:` frontmatter key.
- When working a task, set its status to `in-progress`; when finished, set it to `done`; use `blocked` only when something external stops progress.
- This repo is a static client only: no backend, accounts, database, analytics, or personal data collection.
- Deployment target is static hosting/container serving of built files; keep changes compatible with `vite build` output.
- Keep protocol behavior deterministic and config-driven; do not add AI or runtime clinical interpretation.
- Hebrew RTL and mobile-first behavior are required from the first task.

## Commands
- `npm run dev` for local development.
- `npm run build` runs `tsc -b` then `vite build`.
- `npm run test` runs Vitest in run mode.
- `npm run lint` runs ESLint.
- Run `lint` and `test` before shipping protocol or UI changes; run `build` when changing app wiring or deploy output.

## Protocol engine
- `validateProtocol.ts` is the gate for YAML shape and node references.
- `loadProtocol.ts` throws on invalid YAML and warns on depth over 5 question steps.
- Tests live next to the engine code; prefer adding focused Vitest coverage there.

## Style and conventions
- Keep changes small and avoid adding abstractions unless they support the current MVP.
- Preserve the existing RTL Hebrew UI copy and emergency action visibility.
- Do not remove or reorder `.tasks/README.md` guidance unless the implementation plan changes.
