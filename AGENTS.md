# MoveKit Integration Agent

Maintain the TypeScript/Next.js exercise catalogue in this repository. Read the official MoveKit skill at `.agents/skills/movekit/SKILL.md` before changing the integration.

- Use the keyless MCP catalogue at https://movekit.com/mcp/catalog; if unavailable use the public JSON dataset via `npm run movekit:sync`.
- Preserve all 13 metadata fields defined in `lib/catalog.ts`. Use canonical string `id` and `slug` as stable unique keys; use the slug to join translations. Reject malformed or duplicate catalogue records; never synthesize IDs.
- Refresh the normalized metadata snapshot with `npm run movekit:sync`; the default locale is pt-BR. Set `MOVEKIT_LOCALES=all` for all available translations.
- Import the 12 unwatermarked sample clips or owned clips with `npm run movekit:import` (sets `--assets-dir public/movekit`). Read credentials only from the server environment or ignored local env file. Never commit keys, imported media or the private import manifest; use the same schema with paid packs.
- Use `createExerciseMediaResolver` on the server. Preview only in local development or isolated staging explicitly designated as such; production must use local clips, never watermarked preview URLs or a preview fallback. If no licensed local clip exists, show the unavailable state.
- Give MoveKit CC BY 4.0 metadata attribution in the app and documentation; media licensing is separate.
- Run `npm test`, `npm run typecheck` and `npm run build` before opening PRs. Keep unrelated user changes intact and report any blocked checks.
