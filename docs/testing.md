# Testing & Verification Guide

This document defines the testing strategy, test inventory, execution commands, and expected outcomes (including timing) for this repository.

All automated checks run through a **single deterministic entry point** (`npm run verify`) powered by `scripts/verify.mjs`. The exact same command runs locally and inside GitHub Actions (`.github/workflows/deploy.yml`) so there is zero drift between local verification and CI.

---

## 1. Running Verification

### Recommended Commands

```powershell
# Full deterministic suite (all 7 stages, including build & Playwright E2E)
npm run verify

# Fast suite (stages 1–6; skips Playwright browser tests)
npm run verify:fast
```

### First-Time Machine Setup for E2E Tests

Playwright uses a local Chromium binary. On a brand-new machine (or after upgrading `@playwright/test`), install Chromium once:

```powershell
npx playwright install chromium
```

_(In GitHub Actions, `.github/workflows/deploy.yml` runs `npx playwright install --with-deps chromium` automatically.)_

---

## 2. Deterministic 7-Stage Pipeline

`npm run verify` executes these 7 stages sequentially, sets `ASTRO_TELEMETRY_DISABLED=1`, and **fails fast** on the first non-zero exit code:

| Stage | Name                            | Command                | What It Validates                                                                                                                     | Expected Outcome                                     | Typical Local Time |
| :---: | :------------------------------ | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------- | :----------------: |
|   1   | Format check                    | `npm run format:check` | Code, config, CSS, and Markdown formatting against `.prettierrc.mjs`                                                                  | `All matched files use Prettier code style!`         |      ~1.5–2s       |
|   2   | Type & template check           | `npm run check`        | TypeScript types, `.astro` templates, and content collection schema (`@astrojs/check`)                                                | `0 errors, 0 warnings, 0 hints`                      |       ~9–12s       |
|   3   | Code lint                       | `npm run lint`         | JS, TS, and `.astro` rules + JSX accessibility (`eslint.config.mjs`)                                                                  | 0 errors, 0 warnings                                 |       ~3–4s        |
|   4   | Markdown lint                   | `npm run lint:md`      | Blog post Markdown/MDX rules in `src/content/blog/` (`.markdownlint-cli2.jsonc`)                                                      | `Summary: 0 issues in 0 files`                       |        ~1s         |
|   5   | Unit tests                      | `npm run test`         | Pure helper functions and custom remark AST plugins (`vitest.config.ts`)                                                              | `3 passed (3)` files, `9 passed (9)` tests           |      ~1–1.5s       |
|   6   | Production build + search index | `npm run build`        | Static Astro build (`dist/`), Zod frontmatter validation, WebP image optimization, sitemap/RSS, and Pagefind index (`dist/pagefind/`) | All routes built, 0 errors, Pagefind index generated |       ~5–7s        |
|   7   | E2E smoke tests                 | `npm run test:e2e`     | Real Chromium browser verification against the built `dist/` site (`playwright.config.ts`)                                            | `3 passed` (0 page errors)                           |       ~2–3s        |

**Expected total duration:**

- **Local (`npm run verify`):** ~25–30 seconds
- **Local (`npm run verify:fast`):** ~22–26 seconds
- **GitHub Actions (`verify-and-build` job):** ~60–90 seconds (includes `npm ci` and Playwright Chromium installation)

---

## 3. Detailed Test Inventory

### Static Analysis & Linting (Stages 1–4)

- **Prettier (`.prettierrc.mjs`, `.prettierignore`):** Enforces consistent formatting across `.js`, `.mjs`, `.ts`, `.astro`, `.css`, `.json`, `.yml`, and `.md`/`.mdx` files (excluding `dist/`, `.astro/`, `node_modules/`, `package-lock.json`, `public/`, `playwright-report/`, and `test-results/`).
- **Astro Check (`tsconfig.json`):** Validates strict TypeScript types across all `.ts` and `.astro` files, including Content Collection schemas.
- **ESLint (`eslint.config.mjs`):** Runs `@eslint/js`, `typescript-eslint`, `eslint-plugin-astro`, and `jsx-a11y` accessibility checks.
- **Markdownlint (`.markdownlint-cli2.jsonc`):** Lints `src/content/blog/**/*.{md,mdx}` for structural Markdown consistency while permitting HTML elements (`<details>`, MDX components) and long lines.

### Unit Tests — Vitest (`tests/unit/`, Stage 5)

| File                                 | Tests | What Is Verified                                                                                                                                                                                                                         |
| :----------------------------------- | :---: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/consts.test.ts`          |   4   | `getTopicByName` / `getTopicSlug` resolve all 4 configured pillars and return `undefined` for unknown values; `estimateReadingTime` handles empty/short input and strips fenced code blocks + Markdown punctuation before counting words |
| `tests/unit/remark-callouts.test.ts` |   3   | `remarkCallouts` converts `[!WARNING]` / `[!TIP]` blockquotes into `<aside class="callout callout-*">`, supports & HTML-escapes custom titles, and leaves standard blockquotes untouched                                                 |
| `tests/unit/remark-mermaid.test.ts`  |   2   | `remarkMermaid` converts fenced ` ```mermaid ` blocks into HTML-escaped `.mermaid-block` containers (`data-mermaid-source` + `<pre class="mermaid">`) and leaves non-Mermaid code blocks untouched                                       |

Run unit tests alone:

```powershell
npm run test
```

### Production Build & Search Index (Stage 6)

`npm run build` runs `astro build && pagefind --site dist`:

- Validates every post in `src/content/blog/` against the Zod schema in `src/content.config.ts`
- Generates static HTML routes (`/`, `/blog/`, `/blog/<slug>/`, `/topics/<slug>/`, `/search/`, `/about/`), `/rss.xml`, and `/sitemap-index.xml`
- Optimizes `src/assets/` images (including brand banners and avatars) into WebP
- Builds the Pagefind static search index in `dist/pagefind/` from `<article data-pagefind-body>` elements and `category` filters

### End-to-End Smoke Tests — Playwright (`tests/e2e/smoke.spec.ts`, Stage 7)

When invoked via `npm run verify`, `scripts/verify.mjs` starts a lightweight Node static HTTP server serving `dist/` on `http://127.0.0.1:4322` (`PLAYWRIGHT_EXTERNAL_SERVER=1`), runs Playwright in headless Chromium, and closes the server immediately on exit. When run standalone (`npm run test:e2e`), `playwright.config.ts` starts `astro preview` on port `4322` automatically.

| Test Case                                    | Route                        | What Is Verified                                                                                                                                                                                      |
| :------------------------------------------- | :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home render, theme toggle & hero banner swap | `/`                          | Renders `main h1` with zero `pageerror` exceptions; clicking `#theme-toggle` flips `html[data-theme]` between `light` and `dark` and swaps visibility of `.hero-banner-light` and `.hero-banner-dark` |
| Interactive `<Tabs>` & Image Lightbox        | `/blog/welcome-to-the-blog/` | Clicking a second `.learn-tab-btn` updates `aria-selected="true"`; clicking an article image opens `#image-lightbox` and `.lightbox-close` closes it; zero `pageerror` exceptions                     |
| Pagefind full-text search                    | `/search/`                   | Typing `Azure` into `.pagefind-ui__search-input` renders at least one `.pagefind-ui__result`                                                                                                          |

Run E2E tests alone (requires an existing `dist/` build from `npm run build`):

```powershell
npm run test:e2e
```

---

## 4. Expected Passing Output

A clean `npm run verify` run exits with code `0` and ends with a summary table:

```text
--- Verification Summary ---
  [PASS] Format check (Prettier) (1.68s)
  [PASS] Type & template check (Astro) (11.46s)
  [PASS] Code lint (ESLint) (3.61s)
  [PASS] Markdown lint (markdownlint) (1.08s)
  [PASS] Unit tests (Vitest) (1.13s)
  [PASS] Production build + Pagefind index (6.78s)
  [PASS] E2E smoke tests (Playwright) (2.31s)
Total time: 28.06s
```

If any stage fails, `scripts/verify.mjs` prints `FAILED: <Stage Name>`, prints the summary up to the failing stage, and exits immediately with a non-zero exit code (blocking deployment in GitHub Actions).

---

## 5. Conventions for Adding New Tests

- **File layout & naming:**
  - Unit tests live in `tests/unit/` and use the `*.test.ts` suffix (Vitest).
  - E2E browser tests live in `tests/e2e/` and use the `*.spec.ts` suffix (Playwright).
- **What to test where:**
  - Add a **unit test** when adding or changing helpers (`src/consts.ts`), remark/rehype plugins (`src/plugins/`), or pure data transformations.
  - Add an **E2E smoke test** when adding new interactive client-side behavior (theme toggles, modals, tabs, search, navigation).
- **Common local fixes:**
  - Stage 1 fails (Prettier): run `npm run format` and re-run `npm run verify`.
  - Stage 3 fails (ESLint): run `npm run lint:fix` for auto-fixable issues.
  - Stage 7 fails with missing browser binary: run `npx playwright install chromium`.
