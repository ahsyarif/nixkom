# Repository Guide for Agents (`nixkom.id`)

When developing features or creating content in this repository, consult these core project files:

- **[`REFERENCES.md`](./REFERENCES.md)** — Product, UX, feature, and content strategy reference distilled from our 6 benchmark sites (`mytech-blog.com`, `how-did-i-not-know.vercel.app`, `learnsystem.design`, `edufly.dev`, `cloudcaptain.io`, `csverse.alttab.live`). Use this when planning new site sections, interactive tools/simulators, learning paths, comparisons, curated resources, or new content series.
- **[`.agents/skills/technical-writer-id/SKILL.md`](./.agents/skills/technical-writer-id/SKILL.md)** — Mandatory writing style, structure, analogy rules, command formatting, and Mermaid diagram rules for all Indonesian technical content.
- **[`README.md`](./README.md)** — Astro 7 project layout, content frontmatter schemas, commands, and deployment notes.
- **[`SEO-CHECKLIST.md`](./SEO-CHECKLIST.md)** — Ongoing SEO rules and follow-ups for Indonesian search.

## Working Principles

1. **Static-first & lightweight:** Keep `nixkom.id` fast, static (Astro 7), accessible, mobile-friendly, and zero-login (`localStorage` for optional progress/preferences).
2. **Consistent visual craft:** Reuse existing design tokens in `public/style.css` (`Plus Jakarta Sans`, `JetBrains Mono`, `color-scheme: light dark`). Avoid generic "AI-template" visual clutter.
3. **Verify every change:** Run `npm run build` after modifying Astro pages, styles, scripts, or content frontmatter.
