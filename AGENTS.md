<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Delivery workflow for website repositories

- After requested code changes, run the relevant build and tests.
- Commit only task files with a concise message, then push the current working branch.
- Use a protected branch only when explicitly requested by Olivier.
- Deploy with the configured hosting platform CLI and verify production and changed routes.
- Report exact authentication, linkage, or deployment blockers.
- Open website URLs explicitly in Firefox on macOS with `open -a Firefox <url>`.
