# Visual system

The whole site uses one design system, STORCK. Its tokens and type classes live in `src/app/v4/v4.css` under `.storck`; read that file first. Earlier designs (the first Next.js site, v2 and v3) were removed in December 2026. Don't bring their styles, colours or pages back.

## Building a page

- **Pages** live in `src/app/v4/` and are served at clean addresses through `V4_PAGES` in `next.config.ts`. `src/app/v4/layout.tsx` adds the header, menu, contact block, footer and chat.
- **Policy pages** (`/privacy`, `/cookies`, `/terms`, `/security`, `/legal/business`) sit in `src/app/` and use `LegalPageShell`, which wraps them in that same layout. Their text styles are `.sk-legal`.
- **Copy** lives in `src/content/v4/`.
- **Components** live in `src/components/v4/`. Reuse them before writing a new one.

## Type and colour

| Role | Implementation |
|------|----------------|
| Text and headings | Plus Jakarta Sans: `sk-h1` to `sk-h6`, `sk-lead`, `sk-body-l`, `sk-body`, `sk-small` |
| Labels | DM Mono: `sk-label` |
| Handwriting | Covered By Your Grace: `sk-hand` |
| Wordmark | `src/app/fonts/scalr.woff2`: `font-logo` |

Use the `sk-` colours (`bg-sk-surface`, `text-sk-muted`, `border-sk-line`) and radii (`rounded-sk-card`, `rounded-sk-panel`). The site has one light theme.

## Motion

Shared timings are in `src/components/v4/motion.ts`. Respect `prefers-reduced-motion`.

## Shared-link picture and icons

`public/social/scalr-share.jpg`, `public/social/scalr-logo.png` and the icons in `src/app/` use the current wordmark and palette.
