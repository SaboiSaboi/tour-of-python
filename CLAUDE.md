# Tour of Python

A Go-tour-style Python tour. The tour is the product. Challenges (debugging,
performance, algorithms) are practice for after it. See README.md for the
full layout.

## Decisions already made

- All Python runs in the browser via Pyodide in a Web Worker
  (`client/public/pyodide-worker.js`). The server must never run learners' code.
- Nuxt 4 client with `ssr: false`. `npm run generate` builds a static site.
- Django (`server/`) is deferred until accounts or AI feedback on design
  worksheets are needed.
- Pinned dependency versions are deliberate: CodeMirror packages must stay on a
  single copy of `@codemirror/state` and `@codemirror/view`.
- Styling is Tailwind CSS 4 via `@tailwindcss/vite`. Design tokens (colors,
  fonts) are CSS variables, so light and dark mode switch in one place.
- All Markdown is sanitized with DOMPurify before it is rendered. Share links
  and AI output are untrusted, so never use raw `v-html` on unsanitized text.
  The sanitizer also strips images, forms, `style`, `class` and `id`, so
  content can't rely on them.
- Built pages carry a Content-Security-Policy `<meta>` (`client/scripts/csp.mjs`,
  run by `npm run generate`). A new external origin (a CDN, an API) must be
  added there, or the browser blocks it. Re-run the smoke test after.
- Practice interviews (an AI writing rounds from a job description), interview
  mode and the system design walkthrough were removed in December 2026: almost
  nobody used them. Don't bring back features that pull away from the tour
  without usage data that shows people want them.
- Async code runs because the runner gives `asyncio.run()` an event loop that
  sleeps while it waits (`use_blocking_event_loop` in `runner/runner.py`).
  Pyodide's own loop needs WebAssembly stack switching, which Safari and many
  phones lack, so the worker calls Python directly in every browser. Threads
  and `input()` don't work in the browser, so content must not depend on them.
- Usage counts go to our own Cloudflare Worker + D1 (`analytics/`), not a
  third-party service. It stores daily totals, plus per-minute open-tab
  counts for "Online now" that a cron deletes after 10 minutes. Never send
  code, answers, AI replies, keys, share-link contents or learners' own
  challenge titles, and never add cookies or a per-person ID. Keep
  `client/app/pages/privacy.vue` in step with what is counted.
- Open source: code is MIT (`LICENSE`), including `.py` files under
  `content/`. Writing under `content/` (`.md`, `.json`) is CC BY 4.0
  (`content/LICENSE.md`).

## Working on it

- `cd client && npm run dev` rebuilds content JSON, then starts the dev server.
  After editing `content/` or `runner/`, run `npm run content` and reload.
- Check every new or changed exercise: the starter must fail and the solution
  must pass.
  `python3 runner/runner.py <exercise folder>` and again with `--solution`.
- Check all content at once with `python3 runner/check_all.py` (or
  `make check-all`). CI runs it on every pull request.
- `cd client && npx nuxi typecheck` must stay clean.
- After UI changes, run the Playwright smoke test against a running build:
  `cd client && npm run e2e -- http://localhost:3000` (see CONTRIBUTING.md).
- Don't name components `*.client.vue`. The app has `ssr: false` already, and
  Nuxt's client-only wrapper means the component's DOM doesn't exist yet in
  `onMounted`.

## Content style

- Every function in exercise code has type hints and a doctest example showing
  the input shape.
- Tests are plain `test_*` functions using `checks.py` helpers (no pytest).
  Speed tests use `grows_like` with a worst-case `make_input`.
- Plain, short sentences in lessons and tickets. No em dashes.
