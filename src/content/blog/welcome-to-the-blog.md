---
title: 'Welcome to the Blog: Microsoft Platforms, Data, AI, DevOps & Architecture'
description: 'Kickoff post introducing this technical blog and how to author and publish new Markdown articles with Astro and GitHub Pages.'
pubDate: '2026-11-27'
category: 'Architecture'
tags: ['azure', 'microsoft-platforms', 'astro', 'github-pages']
---

Welcome to **JoelMiller74.github.io** — a technical blog focused on practical guidance across **Microsoft Platforms**, with deep dives into:

- **Data Platforms** — Microsoft Fabric, Azure SQL, Cosmos DB, Lakehouse patterns, and data governance
- **AI** — Azure AI Foundry, RAG architectures, agentic workflows, and production AI engineering
- **DevOps** — GitHub Actions, Azure DevOps, Bicep/Terraform IaC, and platform engineering
- **Architecture** — Azure Well-Architected Framework, Landing Zones, security, and resiliency

## Writing a New Post

Create a new `.md` or `.mdx` file inside `src/content/blog/` with the following frontmatter:

```markdown
---
title: 'Designing Resilient Azure Landing Zones'
description: 'Key networking, identity, and governance decisions for enterprise Azure workloads.'
pubDate: '2026-12-01'
category: 'Architecture' # Options: 'Data Platforms' | 'AI' | 'DevOps' | 'Architecture'
tags: ['azure', 'landing-zones', 'bicep']
draft: false
---
```

> Setting `draft: true` keeps a post out of production builds, topic pages, and the RSS feed until it is ready to publish.

## Publishing Workflow

Every push to the `main` branch automatically triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`, which builds the Astro site and deploys it to **GitHub Pages**.

```powershell
# Preview locally while writing
npm run dev

# Build and verify production output
npm run build
```
