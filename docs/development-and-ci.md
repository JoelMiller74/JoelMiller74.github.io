# Development, Testing & CI/CD

This guide documents local development workflows, automated quality gates, GitHub Actions deployment, and dependency maintenance.

---

## 1. Local Development

- **Dev server:** `npm run dev` (serves at `http://localhost:4321` with live reload).
- **Production build & preview:**
  ```powershell
  npm run build
  npm run preview
  ```
  Use `npm run preview` when testing Pagefind search (`/search`) or verifying optimized WebP images and sitemap/RSS output.

---

## 2. Quality Gates & Testing

Run the **single deterministic verification command** locally (this is the exact same command GitHub Actions runs before deploying). For the full test inventory, expected outputs, and timing benchmarks, see [Testing & Verification Guide](testing.md).

```powershell
# Run everything: format:check → check → lint → lint:md → test → build → test:e2e
npm run verify

# Fast variant (skips Playwright E2E)
npm run verify:fast
```

Individual gates can also be run directly:

| Gate               | Command                | Scope                                                                           |
| :----------------- | :--------------------- | :------------------------------------------------------------------------------ |
| Type & Astro check | `npm run check`        | TypeScript and `.astro` templates (`@astrojs/check`)                            |
| Code lint          | `npm run lint`         | ESLint (`eslint.config.mjs`) with Astro & JSX a11y rules                        |
| Markdown lint      | `npm run lint:md`      | Blog posts in `src/content/blog/` (`.markdownlint-cli2.jsonc`)                  |
| Formatting         | `npm run format:check` | Prettier (`.prettierrc.mjs`) — run `npm run format` to auto-format              |
| Unit tests         | `npm run test`         | Vitest (`tests/unit/`): `consts.ts`, `remark-callouts`, `remark-mermaid`        |
| E2E smoke tests    | `npm run test:e2e`     | Playwright Chromium tests (`tests/e2e/smoke.spec.ts`) against `npm run preview` |

### Pre-Commit Hooks (Husky + lint-staged)

`.husky/pre-commit` automatically runs `lint-staged` on staged files before every commit:

- `*.{js,mjs,cjs,ts,astro}` → `eslint --fix` + `prettier --write`
- `*.{css,json,yml,yaml}` → `prettier --write`
- `src/content/blog/**/*.{md,mdx}` → `markdownlint-cli2` + `prettier --write`

---

## 3. GitHub Actions CI/CD (`.github/workflows/deploy.yml`)

The workflow runs on Node.js 24 using Node 24–native action versions (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`):

- **On `pull_request` to `main`:** Installs dependencies and Playwright Chromium, then runs `npm run verify` (does **not** deploy).
- **On `push` to `main` or manual `workflow_dispatch`:** Runs `npm run verify`, uploads `./dist`, and deploys to the `github-pages` environment.

### GitHub Repository Prerequisites

1. Repository **Settings → Pages → Build and deployment → Source** must be set to **GitHub Actions**.
2. Default branch must be `main`.

---

## 4. Dependency Maintenance Policy

- Check for outdated packages and security advisories periodically:
  ```powershell
  npm outdated
  npm audit
  ```
- **Safe updates:** Patch and minor updates (`npm update`) can be applied after verifying `npm run check`, `npm run lint`, `npm run test`, and `npm run build`.
- **Major updates:** Review peer-dependency compatibility before bumping major versions (for example, keep `typescript` on `6.x` until `@astrojs/check` and `typescript-eslint` formally support TypeScript 7 without peer conflicts).
- **Astro Markdown processor:** `astro.config.mjs` uses `unified({...})` from `@astrojs/markdown-remark` to stay aligned with Astro 7+ and avoid deprecated legacy `markdown.remarkPlugins`/`rehypePlugins` warnings.
