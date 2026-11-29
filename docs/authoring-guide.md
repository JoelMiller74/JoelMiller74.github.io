# Authoring Guide

All blog articles live in `src/content/blog/` as Markdown (`.md`) or MDX (`.mdx`) files. The filename becomes the URL slug (for example, `src/content/blog/fabric-lakehouse-patterns.md` publishes at `/blog/fabric-lakehouse-patterns/`).

Use `src/content/blog/template.md` as a starting point for new posts.

---

## 1. Frontmatter Schema

Every post is validated at build time by the Zod schema in `src/content.config.ts`:

```yaml
---
title: 'Designing Resilient Azure Landing Zones'
description: 'Key networking, identity, and governance decisions for enterprise Azure workloads.'
pubDate: '2026-12-01'
updatedDate: '2026-12-10' # Optional
category: 'Architecture' # Optional: 'Data Platforms' | 'AI' | 'DevOps' | 'Architecture'
tags: ['azure', 'landing-zones'] # Optional: lowercase hyphenated strings
appliesTo: ['Microsoft Azure'] # Optional: renders the "Applies to:" bar under the title
series: 'Azure Landing Zones' # Optional: groups related posts into a Guided Series
seriesOrder: 1 # Optional: numeric chapter order within the series
heroImage: '../../assets/my-banner.jpg' # Optional: banner image + Open Graph preview image
draft: false # Optional (defaults to false)
---
```

### Categories vs. Tags

- **`category`** assigns a post to one of the four primary pillars (`Data Platforms`, `AI`, `DevOps`, `Architecture`). It controls the color-coded badge, homepage counts, `/topics/<slug>/` archive pages, and Pagefind category filter.
- **`tags`** are freeform keywords rendered as `#tag` pills in the post header and blog index.

---

## 2. Publishing & Unpublishing

- **Keep a post as a draft (unpublished):** Set `draft: true`. Draft posts are excluded from the homepage, `/blog/`, `/topics/`, individual routes, Pagefind search, and `/rss.xml` while remaining tracked in Git.
- **Publish a post:** Set `draft: false` (or omit `draft`), commit, and push to `main`. GitHub Actions automatically runs all checks, builds the site, updates the Pagefind index, and deploys to GitHub Pages.
- **Unpublish a live post:** Set `draft: true` (or delete the file), commit, and push to `main`.

---

## 3. Formatting & Microsoft Learn–Style Components

### Colored Callout Alerts (`.md` & `.mdx`)

Powered by `src/plugins/remark-callouts.mjs`:

| Syntax                          | Color         | Default Title    |
| :------------------------------ | :------------ | :--------------- |
| `> [!NOTE]` or `> [!INFO]`      | Azure Blue    | Note / Info      |
| `> [!TIP]`                      | Emerald Green | Tip              |
| `> [!IMPORTANT]`                | Violet        | Important        |
| `> [!WARNING]`                  | Amber         | Warning          |
| `> [!DANGER]` or `> [!CAUTION]` | Red           | Danger / Caution |

Add an optional custom bold title right after the tag:

```markdown
> [!WARNING] Subscription Quotas
> Verify regional vCPU quotas before deploying GPU node pools in AKS.
```

### Code Blocks with Expressive Code (`.md` & `.mdx`)

All fenced code blocks automatically include light/dark syntax highlighting and a Copy button. You can add filenames, line highlights, and diffs:

````markdown
```bicep title="main.bicep" {3}
param location string = resourceGroup().location
```
````

### Mermaid Architecture Diagrams (`.md` & `.mdx`)

Powered by `src/plugins/remark-mermaid.mjs` and `src/components/MermaidInit.astro`. Diagrams render client-side and automatically re-theme when toggling light/dark mode:

````markdown
```mermaid
flowchart LR
  A["Ingest"] --> B["OneLake"] --> C["Power BI"]
```
````

### Collapsible Sections (`.md` & `.mdx`)

Use standard HTML `<details>` and `<summary>` tags for expandable troubleshooting notes or reference outputs:

```markdown
<details>
<summary>Troubleshooting RBAC propagation</summary>

Role assignments can take up to 5 minutes to propagate across Microsoft Entra ID.

</details>
```

### Tabbed Content (`.mdx` only)

Import `Tabs` and `TabItem` to show multi-tool examples (Azure CLI, PowerShell, Bicep, Portal). Passing `syncKey` synchronizes tab selection across the page and persists the reader's preference in `localStorage`:

````mdx
import TabItem from '../../components/TabItem.astro';
import Tabs from '../../components/Tabs.astro';

<Tabs syncKey="tool">
  <TabItem label="Azure CLI">```bash az group create --name rg-demo --location eastus2 ```</TabItem>
  <TabItem label="PowerShell">
    ```powershell New-AzResourceGroup -Name 'rg-demo' -Location 'eastus2' ```
  </TabItem>
</Tabs>
````

### Numbered Step Timelines (`.mdx` only)

Wrap an ordered Markdown list in `<Steps>`:

```mdx
import Steps from '../../components/Steps.astro';

<Steps>1. **Provision the workspace** 2. **Configure managed identity**</Steps>
```

---

## 4. Adding Images

- **Optimized images (recommended for PNG/JPG):** Place files in `src/assets/` (for example, `src/assets/my-post/diagram.png`) and reference them with a relative path from `src/content/blog/`:
  ```markdown
  ![Architecture diagram](../../assets/my-post/diagram.png)
  ```
  Astro automatically validates paths, converts to WebP, and sets dimensions. Clicking any image in a post opens the full-screen lightbox.
- **Static unoptimized assets (SVGs, GIFs, fixed URLs):** Place files in `public/images/` and reference them with `/images/file.svg`.

---

## 5. Multi-Part Guided Series

To link multiple posts into a numbered guide, give each post the same `series` string and a numeric `seriesOrder`:

```yaml
series: 'Microsoft Fabric Medallion Guide'
seriesOrder: 1
```

Posts in a series automatically display a **Guided Series** chapter list at the top and **Previous / Next** navigation cards at the bottom.
