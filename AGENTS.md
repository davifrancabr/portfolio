<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Repo facts (verified)

- pnpm + Turborepo monorepo (`pnpm-workspace.yaml`: `apps/*`, `packages/*`). Use `pnpm` (`packageManager: pnpm@11.25.0`, Node `>=24` in `package.json`).
- No test task/script is configured in any workspace package; no CI workflows or other agent-instruction files were found.
- `README.md` is mostly stock `create-turbo` boilerplate (includes duplicated/wrong example commands); treat `package.json`, `turbo.json`, and workspace `package.json` files as the source of truth.

## Commands (run from repo root unless noted)

- Install: `pnpm install`
- Dev (all): `pnpm dev` (`turbo run dev`; persistent, uncached). Apps: `web` = Next dev on port `3000`, `docs` = Next dev on port `3001`.
- Build (all): `pnpm build`
- Lint (all): `pnpm lint` (ESLint; packages use `--max-warnings 0`)
- Type check (all): `pnpm check-types`
- Format: `pnpm format` (Prettier on `**/*.{ts,tsx,md}`)
- Focused package/task (preferred): `pnpm exec turbo <task> --filter=<package>` (examples: `pnpm exec turbo dev --filter=web`, `pnpm exec turbo lint --filter=@repo/ui`, `pnpm exec turbo check-types --filter=docs`).
- Package-local scripts also exist (e.g. `pnpm --filter web dev`, `pnpm --filter @repo/ui lint`); use Turbo filters when you need dependency-aware task graph behavior.

## Structure / wiring

- `apps/web` and `apps/docs`: Next.js 16 App Router apps (`app/` entrypoints like `app/page.tsx`, `app/layout.tsx`). Both depend on `@repo/ui`.
- `packages/ui` (`@repo/ui`): shared React component package. Exports are source-mapped (`"./*": "./src/*.tsx"`), so imports look like `@repo/ui/button` and resolve to `packages/ui/src/button.tsx` (no separate build step). Client components must include `"use client"` when needed.
- `packages/eslint-config` (`@repo/eslint-config`): flat ESLint config exports (`./base`, `./next-js`, `./react-internal`) consumed by apps/packages via `eslint.config.*`.
- `packages/typescript-config` (`@repo/typescript-config`): shared TS configs (`base.json`, `nextjs.json`, `react-library.json`).

## Task / tooling quirks

- `turbo.json`: `build` depends on `^build`, includes `.env*` as inputs, and caches Next outputs `.next/**` (excluding `.next/cache/**` and `.next/dev/**`). `lint`/`check-types` depend on upstream `^lint`/`^check-types`.
- Next app `check-types` scripts run `next typegen && tsc --noEmit` (not just `tsc`); keep that order when debugging type issues.
- `apps/web/next-env.d.ts` and `apps/docs/next-env.d.ts` are present/generated Next artifacts; don't hand-edit unless reproducing Next's output.
- `packages/ui/package.json` contains `generate:component` (`turbo gen react-component`), but no `turbo/generators` templates are currently present in `packages/ui`; verify generator setup before relying on it.
