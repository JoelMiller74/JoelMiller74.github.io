# Joel Miller — Microsoft Platforms Technical Blog

A static technical blog built with [Astro 7](https://astro.build/) and hosted on **GitHub Pages** at [https://joelmiller74.github.io/](https://joelmiller74.github.io/).

Focused on practical engineering guidance, reference architectures, and lessons learned across **Microsoft Platforms**:

- **Data Platforms** — Microsoft Fabric, Azure SQL, Cosmos DB, Lakehouse design, and data governance
- **AI** — Azure AI Foundry, OpenAI patterns, RAG architectures, and agentic workflows
- **DevOps** — GitHub Actions, Azure DevOps, Bicep/Terraform IaC, and platform engineering
- **Architecture** — Azure Well-Architected Framework, Landing Zones, security, and resiliency

## Key Features

- **Light & Dark Editorial Theme** — Zero-flash theme switcher with dual light/dark hero banners and per-pillar color accents
- **Microsoft Learn–Style Authoring** — Colored callout alerts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!DANGER]`), synced `<Tabs>`, numbered `<Steps>`, collapsible `<details>`, _"Applies to"_ badges, Guided Series navigation, and _"Edit this page on GitHub"_ links
- **Rich Technical Content** — Expressive Code blocks (titles, diffs, terminal frames, copy buttons), live theme-aware Mermaid diagrams, heading `#` anchor links, sticky _"On this page"_ TOC, and click-to-zoom image lightbox
- **Static Full-Text Search** — Build-time [Pagefind](https://pagefind.app/) index at `/search`
- **Community & Syndication** — GitHub Discussions comments via [Giscus](https://giscus.app/), RSS feed (`/rss.xml`), sitemap (`/sitemap-index.xml`), and `robots.txt`
- **Automated Quality Gates & CI/CD** — Type-checking (`astro check`), ESLint, Markdownlint, Prettier, Vitest unit tests, Playwright E2E smoke tests, Husky pre-commit hooks, and GitHub Actions deployment

## Quick Start

**Prerequisites:** Node.js `>=22.23.4` (Node 24 LTS recommended)

```powershell
# 1. Install dependencies
npm install

# 2. Start local dev server (http://localhost:4321)
npm run dev

# 3. Build static site + Pagefind search index
npm run build

# 4. Preview production build locally (including search)
npm run preview
```

## Available Scripts

| Command                      | Description                                                                           |
| :--------------------------- | :------------------------------------------------------------------------------------ |
| `npm run dev`                | Start the local Astro dev server with live reload                                     |
| `npm run build`              | Run `astro build` and generate the Pagefind search index in `dist/pagefind`           |
| `npm run preview`            | Serve the production `dist/` build locally                                            |
| `npm run check`              | Run `astro check` for Astro & TypeScript diagnostics                                  |
| `npm run lint`               | Run ESLint across JS, TS, and Astro files                                             |
| `npm run lint:fix`           | Auto-fix ESLint issues                                                                |
| `npm run lint:md`            | Lint blog posts in `src/content/blog/` with `markdownlint-cli2`                       |
| `npm run format`             | Format repository files with Prettier                                                 |
| `npm run format:check`       | Verify Prettier formatting without modifying files                                    |
| `npm run test`               | Run Vitest unit tests (`tests/unit/`)                                                 |
| `npm run test:e2e`           | Run Playwright E2E smoke tests (`tests/e2e/`)                                         |
| `npm run verify`             | Run the full deterministic verification suite (format, check, lint, test, build, E2E) |
| `npm run verify:fast`        | Run all verification checks and build without Playwright E2E                          |
| `npm run reset-site`         | Interactive wizard to reset posts, branding, and metadata for a new site owner        |
| `npm run reset-site:dry-run` | Preview what `reset-site` would change without modifying any files                    |

## Project Structure

```text
├── .github/workflows/deploy.yml   # CI quality gates + GitHub Pages deployment
├── docs/                          # Site management & authoring documentation
├── public/                        # Static files (favicons, robots.txt, OG avatar)
├── src/
│   ├── assets/brand/              # Optimized brand banners & profile avatar
│   ├── components/                # Header, Footer, Tabs, Steps, Lightbox, Comments, Mermaid
│   ├── content/blog/              # Markdown (.md) and MDX (.mdx) blog posts
│   ├── layouts/BlogPost.astro     # Article layout (TOC, Series, Applies To, Prev/Next)
│   ├── pages/                     # Routes (/, /blog, /topics/[topic], /search, /about, /rss.xml)
│   ├── plugins/                   # Custom remark plugins (Mermaid, Callout alerts)
│   ├── styles/global.css          # Light/dark design system & typography
│   ├── consts.ts                  # Site metadata, topic pillars, Giscus config
│   └── content.config.ts          # Zod frontmatter schema for blog posts
├── tests/
│   ├── unit/                      # Vitest unit tests
│   └── e2e/                       # Playwright smoke tests
└── astro.config.mjs               # Astro, Expressive Code, MDX, Sitemap & unified plugins
```

## Documentation

Full operational guides live in [`docs/`](docs/README.md):

- [Authoring Guide](docs/authoring-guide.md) — Writing posts, frontmatter schema, callouts, tabs, steps, diagrams, images, and publishing/unpublishing
- [Site Management Guide](docs/site-management.md) — Site identity, brand assets, theming, Giscus comments, search, and SEO
- [Testing & Verification Guide](docs/testing.md) — Deterministic `npm run verify` pipeline, test inventory, expected outcomes, and timing benchmarks
- [Development & CI/CD Guide](docs/development-and-ci.md) — Local workflows, pre-commit hooks, GitHub Actions deployment, and dependency maintenance
