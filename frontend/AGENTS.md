<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Testing (Vitest + BDD)

- Run tests: `bun run test:run` (CI) or `bun run test` (watch)
- Run with UI: `bun run test:ui`
- Coverage: `bun run coverage`
- Lint: `bun run lint`
- The BDD suite uses `@amiceli/vitest-cucumber` with Gherkin `.feature` files under `tests/features/` and step definitions under `tests/specs/`.
- Scenarios marked with `@pending` are skipped until their source code lands; remove the tag and implement the steps to activate them.
- The backend (`backend/`) does not exist yet. When it is initialized in PR 0, replicate the same Vitest + `@amiceli/vitest-cucumber` setup under `backend/tests/features` and `backend/tests/specs`.
