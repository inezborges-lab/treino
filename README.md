# Treino — MoveKit

Next.js + TypeScript catalogue of exercises. Canonical MoveKit IDs and slugs are preserved. The app displays Portuguese exercise names when available (pt-BR), with English fallbacks.

## Setup

Requires Node.js 22.18+ and npm. From the repository root:

```bash
npm ci
npm run movekit:import
npm run dev
```

Open http://localhost:3000. No MoveKit API key is required for the 12 free sample clips. The metadata snapshot is under `data/`; update it with `npm run movekit:sync`. To download the other 11 translations too:

```bash
MOVEKIT_LOCALES=all npm run movekit:sync
```

## Codex

The official MoveKit skill is vendored under `.agents/skills/movekit/` (MIT license included), pinned to its upstream revision. The standard installation command is `npx skills add movekit-dev/agent-skills`. The workspace MCP configuration is in `.codex/config.toml`; if the cloud environment does not load it, run:

```bash
codex mcp add movekit --url https://movekit.com/mcp/catalog
```

The public metadata sync works even without MCP. No API key is needed for catalogue queries.

## Production

Run `npm ci`, `npm run movekit:import`, `npm run build`, then `npm start` in the deployment environment. The importer downloads clips into `public/movekit/` and writes the local manifest to `movekit/catalog.json`; retain both for deployment and between builds (the importer reuses verified files). On cacheless hosts, use a persistent build volume or import once into your own storage before deploying to avoid repeated downloads and monthly limits. If a clip is missing, the UI shows an unavailable state; it never falls back to watermarked previews in production.

Development uses previews. In an **isolated staging deployment only**, set `MOVEKIT_DEPLOY_STAGE=staging` to enable previews. Keep it unset or set to `production` for production. A Vercel production environment always selects local media. Do not copy staging configuration to production.

To upgrade, configure the secret `MOVEKIT_API_KEY` in your deployment's secret store (or ignored `.env.local` for a local import) and rerun `npm run movekit:import`. The importer fetches licensed clips; no changes to the exercise schema or player are necessary. Never commit paid media or keys to this public repository.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Attribution

Exercise metadata and translations: **MoveKit**, https://movekit.com, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The data has been normalized to the 13 required fields and localized for display; media and posters are licensed separately. Source: https://github.com/movekit-dev/exercise-database.
