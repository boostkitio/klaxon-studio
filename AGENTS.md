- Every form has `method="post"` and its button is `SubmitButton` (`src/components/ui/SubmitButton.tsx`), which is off until React has taken over the page and looks the same meanwhile: pressed sooner, the browser sends the form itself and puts what was typed in the web address. `src/components/earlyPress.test.mjs` checks every form in the code.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
