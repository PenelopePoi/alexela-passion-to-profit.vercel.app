# AleXelA Insights recovery release

## Scope in this commit
- Preserve the full premium-pricing article body available in commit 72650a8; retain its wording inside an expanded editorial article.
- Add research references, clear limits, segmentation, anchoring, perceived value, brand equity and a local scenario calculator.
- Add a searchable, topic-filtered resource center and three practical guides: service pricing, raster versus vector and marketing in Brevard County.
- Connect homepage navigation/footer, price guide, branding and marketing pages. Add unique metadata, canonical URLs, Article/CollectionPage/BreadcrumbList data and sitemap entries.
- Keep approved artwork, client image assignments and pricing unchanged.
- Keep editorial content editable in scripts/insights/content.json. Regenerate with node scripts/insights/build.mjs.

## Validation status
This release was recovered through GitHub after the original execution environment went offline. The original local workspace had 113 passing tests and a successful Vite build, but contained a larger, different set of changes. Those results do NOT establish that this recovered commit passes. Its separate deployment must run TypeScript, Vitest and a production build, and the results must be checked.
The earlier browser session verified the original implementation's pricing calculator, topic filters and empty results. Visual/mobile checks of the recovered commit remain incomplete unless subsequently recorded.

## Remaining work
The original, inaccessible workspace also contained drafts of the remaining eleven requested articles, two case studies, two service guides and a silhouette vectorizer. None is included or claimed deployed by this recovery release.
The original repository-wide TypeScript command required installing the existing mcp-server package's dependencies; that installation is included in the recovery deployment check.
Local keyword/search-intent and competitor discovery was qualitative. No verified keyword-volume data, competitor conversion data or actual production-cost ledger was available. No prices were changed.
No GBP, Search Console, GA4 or Bing account was connected or claimed verified. No measured rankings, leads, revenue or field Core Web Vitals are available.
Advanced tracing, Bézier/boolean editing, BMX readable-text pairing, Avery imposition and complete production workflows still require implementation and independent checks.
The secondary service sitemap was reconciled to the five dedicated service HTML pages. Legacy SPA-fallback routes are no longer advertised as distinct service pages.
Vercel's repository build command now installs existing MCP dependencies, runs TypeScript and all tests, then builds. The initial API-level build-command override was not effective because vercel.json took precedence; it is not counted as a test run.
Checkout, AI provider transactions, mobile accessibility, WCAG conformance, real print output and hardware have not been fully verified.
No approval is needed for the unchanged pricing. Any proposed price change must be presented for approval with costs and comparable competitor scope.

## Research
Official Google helpful-content and AI-search guidance informed the preference for useful, crawlable pages rather than duplicate city pages or speculative search claims.
Original research is linked in the pricing article; the article distinguishes study findings from the application to creative services.
