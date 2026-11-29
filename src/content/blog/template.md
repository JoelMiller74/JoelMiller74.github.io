---
title: 'Post Title'
description: 'One-sentence summary of this article.'
pubDate: '2026-12-01'
category: 'Architecture' # Options: 'Data Platforms' | 'AI' | 'DevOps' | 'Architecture'
tags: ['azure']
appliesTo: ['Microsoft Azure'] # Optional: renders "Applies to:" bar
# series: 'My Multi-Part Guide' # Optional: groups posts into a Guided Series
# seriesOrder: 1                # Optional: chapter order inside the series
draft: true
---

Write your introduction here.

## Overview

Add your first section here.

> [!NOTE]
> Use `[!NOTE]` or `[!INFO]` for helpful background context (Blue).

> [!TIP] Best Practice
> Add a custom title right after the tag! `[!TIP]` renders in Green.

> [!IMPORTANT]
> Highlight key architecture or security requirements (Violet).

> [!WARNING]
> Flag breaking changes or common pitfalls (Amber).

> [!DANGER] Production Impact
> Use `[!DANGER]` or `[!CAUTION]` for destructive or high-risk actions (Red).

```mermaid
flowchart LR
  A["Source"] --> B["Process"] --> C["Destination"]
```

## Implementation

```bicep title="main.bicep"
param location string = resourceGroup().location
```

<details>
<summary>Expandable troubleshooting or reference notes</summary>

Add collapsible details, logs, or FAQs here.

</details>

## Summary

Wrap up with key takeaways.
