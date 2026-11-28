# AGENTS.md — Portfolio (monorepo)

Guia central para agentes de código (e humanos) neste repositório. Ele descreve o que vale para **todo o monorepo**. Cada app tem seu próprio `AGENTS.md` com regras específicas de domínio; quando houver conflito, o arquivo mais próximo do código editado vence.

## Visão geral

Monorepo de portfolio de Davi Franca, gerenciado com **Turborepo** e **Bun workspaces**. Reúne apps full-stack independentes (`apps/*`) e pacotes internos compartilhados (`packages/*`).

| Caminho                      | Pacote                                    | O que é                                                        | Estado                                                                                                       |
| ---------------------------- | ----------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `apps/melodia`               | `melodia`                                 | App de streaming de músicas (Next.js 16, Drizzle, Better Auth) | Em desenvolvimento: auth, home/player, docs, changelog, roadmap, perfil e admin; catálogo real em construção |
| `packages/eslint-config`     | `@Davifranca-Portfolio/eslint-config`     | Configs ESLint (`base`, `next-js`, `react-internal`)           | Funcional, mas não consumida pelo `melodia`                                                                  |
| `packages/typescript-config` | `@Davifranca-Portfolio/typescript-config` | `base`, `nextjs`, `react-library`, `tanstack-react`            | Funcional, mas não consumida pelo `melodia`                                                                  |

Esses são os únicos workspaces registrados no `bun.lock`. O diretório `packages/ui` existe localmente, mas não tem `package.json` nem código versionado (apenas `node_modules/`); `packages/shared` não existe nesta cópia. Não importe `@Davifranca-Portfolio/ui` ou `@Davifranca-Portfolio/shared` como se estivessem disponíveis.

## Ambiente

- **Node** `>=24`. **Bun** é o gerenciador de pacotes: a raiz pede `1.3.14` em `devEngines`, enquanto `apps/melodia` declara `packageManager: bun@1.4.2` (divergência conhecida). Use `bun`, nunca `npm`/`yarn`/`pnpm`, para não gerar lockfiles paralelos.
- **TypeScript 7** e **ESLint 10** conforme o `package.json` de cada workspace. A combinação atual de `typescript-eslint@8` com TS 7 quebra o lint do app (ver "Problemas conhecidos").
- Variáveis de ambiente ficam em `.env*` (ignorados pelo git). Cada app que precisar delas deve manter um `.env.example` atualizado. Nunca commite segredos.

## Comandos

Rode da **raiz**:

```bash
bun install                          # instala todos os workspaces
bun run dev                          # turbo run dev (todos os apps)
bun run build                        # turbo run build
bun run lint                         # turbo run lint
bun run check-types                  # turbo run check-types
bun run test                         # turbo run test (Vitest nos workspaces com testes)
bun run format                       # prettier --write "**/*.{ts,tsx,md}"

# Restringir a um workspace (use o nome do pacote)
bunx turbo run dev --filter=melodia
bunx turbo run build --filter=melodia
bunx turbo run test --filter=melodia
```

Pipeline em `turbo.json`: `build` depende de `^build` e cacheia `.next/**` (exceto `cache` e `dev`); `lint` e `check-types` dependem das mesmas tarefas dos pacotes de que dependem; `dev` é persistente e sem cache.

**Importante:** o Turbo só executa tarefas declaradas em `turbo.json` e scripts existentes no `package.json`. Hoje `bun run check-types` na raiz não executa nada (nenhum workspace define `check-types`), e `bunx turbo run typecheck --filter=melodia` falha porque `typecheck` não é uma task do Turbo. Para checar tipos do app, rode `bun run typecheck` dentro de `apps/melodia`.

O CI em `.github/workflows/tests.yml` segue esse mesmo caminho: `bun install --frozen-lockfile`, `bun run test` na raiz (Turbo/Vitest) e `bun run typecheck` em `apps/melodia`, com `bunx next typegen` antes do `tsc` (sem `.next/types`, `PageProps` e `LayoutProps` geram TS2304). O `lint` não roda no CI por causa da incompatibilidade conhecida do toolchain.

## Estrutura

```
.
├─ .github/
│  └─ workflows/
│     └─ tests.yml           # CI: testes e checagem de tipos
├─ apps/
│  └─ melodia/               # app Next.js (ver apps/melodia/AGENTS.md)
├─ packages/
│  ├─ eslint-config/         # base.js, next.js, react-internal.js
│  └─ typescript-config/     # base.json, nextjs.json, react-library.json, tanstack-react.json
├─ turbo.json
├─ package.json              # workspaces: apps/*, packages/*
└─ bun.lock
```

## Convenções gerais

- **Idioma:** texto de UI em pt-BR; código, identificadores e mensagens de commit em inglês. Documentação (README/AGENTS) em pt-BR.
- **TypeScript estrito**, sem `any`. Prefira derivar tipos a duplicá-los.
- **Imports:** apps usam o alias `@/` para `src/`. Se pacotes internos voltarem a existir, importe-os pelo nome do pacote (`@Davifranca-Portfolio/eslint-config/base`), nunca por caminho relativo atravessando workspaces.
- **Formatação:** Prettier. `apps/melodia/.prettierrc` usa aspas simples, sem vírgula final e `arrowParens: avoid`. Mantenha o estilo do arquivo que você está editando; arquivos gerados por `shadcn` (`src/components/ui/*`) usam aspas duplas e não devem ser reformatados em massa.
- **Código compartilhado:** só promova algo para `packages/*` quando 2+ apps realmente usarem. Enquanto isso, mantenha dentro do app.
- **Dependências:** adicione no workspace que usa (`bun add <pkg> --cwd apps/melodia` ou `cd` no workspace). Evite divergência de versão de `react`, `next`, `typescript` e `better-auth` entre apps sem motivo.
- **Commits pequenos e focados**; não misture mudança de infraestrutura com feature.

## Stack comum dos apps

Todos os apps do portfolio seguem, em geral, a mesma base:

- Next.js 16 (App Router, React 19, React Compiler ligado), Tailwind CSS 4, shadcn/ui (`base-luma`) com `@base-ui/react` e `lucide-react`.
- PostgreSQL com Drizzle ORM e Better Auth para autenticação.

**Next.js 16 tem mudanças incompatíveis** em relação ao que modelos costumam conhecer (por exemplo, `proxy.ts` no lugar de `middleware.ts`, e tipos globais como `LayoutProps<'/'>`). Antes de escrever código de Next, leia a documentação embarcada em `node_modules/next/dist/docs/` **do app em que está trabalhando** (em monorepo, o pacote `next` pode não estar visível a partir da raiz). Respeite avisos de depreciação.

O bloco `<!-- BEGIN:nextjs-agent-rules -->` em `apps/*/AGENTS.md` é escrito e recriado por `next dev`. Não o remova à mão; commite-o junto com o trabalho para manter a árvore limpa.

## Problemas conhecidos (corrija ao tocar na área)

Estes pontos foram verificados no estado atual do repositório. Não os trate como comportamento intencional:

1. **Lint do Melodia quebrado pela toolchain.** `bun run lint` falha antes de analisar os arquivos: `eslint-config-next@16.4.5` carrega `typescript-eslint@8.68`, que não suporta TypeScript 7.0. `bun run typecheck` e `bun run test` passam; alinhe as versões do toolchain antes de atribuir a falha ao código do app.
2. **Checagem de tipos fora do Turbo.** `bun run check-types` não executa tarefa alguma e `bunx turbo run typecheck --filter=melodia` falha. Use `bun run typecheck` no app ou adicione uma task `typecheck` em `turbo.json` (com o script correspondente nos workspaces).
3. **Bun divergente.** A raiz pede `1.3.14` (`devEngines`) e `apps/melodia` declara `packageManager: bun@1.4.2`.
4. **Pacotes compartilhados indisponíveis.** `packages/ui` não é workspace versionado (só `node_modules/` local) e `packages/shared` não existe. Os componentes de UI usados pelo app ficam em `apps/melodia/src/components/ui`. Não promova código para `packages/*` sem pelo menos 2 apps consumidores.

## Checklist antes de concluir uma tarefa

- [ ] `bun run typecheck` e `bun run test` passam em `apps/melodia`; `bun run lint` é executado e, se falhar apenas pela incompatibilidade TS 7 / `typescript-eslint` conhecida, a limitação é registrada
- [ ] `bun run build` passa se a mudança toca build, rotas ou config
- [ ] Migration gerada se o schema do banco mudou (ver `AGENTS.md` do app)
- [ ] Nenhum segredo commitado; `.env.example` atualizado
- [ ] `AGENTS.md`/`README.md` atualizados se comandos, estrutura ou convenções mudaram
- [ ] Se criou ou renomeou um workspace, confirme que `bun install` atualiza o `bun.lock` sem erros
