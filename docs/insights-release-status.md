# AleXelA Insights — verified release
## Production result
Production deployment: dpl_AcMtPkVFM5uTfRppPLHp3D86TyDs
Production source: 71aaed3bbcda8dbccf3956eab6ce17ca021b88b3
Feature commit: b031855fd2ac727e618141fd67a7dce95f446f89
Vercel returned READY and confirmed the public alexela-passion-to-profit.vercel.app alias points to this source.
This documentation update records the result; it does not change runtime files.

## Completed scope
- Expanded premium-pricing article while preserving the complete article body available in the prior repository commit.
- Research references and explanations for price-quality heuristics, signaling, perceived value, brand equity, anchoring, segmentation and value-based pricing.
- Local scenario calculator for revenue, variable costs, contribution, operating profit, margin, break-even orders and matching prior profit. Order volume remains a user assumption, not a forecast.
- Searchable Insights hub and three supporting guides: service pricing, raster versus vector and marketing in Brevard County.
- Homepage navigation/footer and bidirectional contextual links with pricing, branding and marketing pages.
- Unique metadata, canonical URLs, social metadata, Article/CollectionPage/BreadcrumbList data and sitemap entries.
- Secondary service sitemap now lists the five real service HTML pages rather than legacy routes that fall back to the SPA.
- Deployment build command runs checks before building.
- Approved artwork, portfolio before/after assignments and prices remain unchanged.

## Validation actually performed
The recovered release passed, on Vercel:
1. npm ci --prefix mcp-server --no-audit --no-fund (existing dependency manifest)
2. npx tsc --noEmit
3. npm test — 15 test files, 104 tests passed
4. npm run build — successful Vite build
5. Deployment READY, with verified source SHA and production alias.

The 12 new regression tests cover scenario arithmetic, loss/zero cases, invalid inputs, currency rounding, actual calculator-form behavior, search combinations and empty states, metadata/JSON-LD, local links, sitemap membership, preservation of prior article text, regeneration without drift and dedicated service sitemap paths.

After deployment, the following public paths all returned HTTP 200:
- /insights/premium-pricing-strategy.html
- /insights/index.html
- /insights/price-your-services.html
- /insights/raster-vs-vector.html
- /insights/market-local-business-brevard.html
- /insights/calculator.js
- /insights/search.js
- /insights/insights.css
- /sitemap.xml
- /seo/sitemap-services.xml

Live article checks confirmed calculator markup, parseable Article and BreadcrumbList data and sitemap inclusion.
Browser interaction checks were performed on the earlier local implementation: calculator loss scenario, text search, topic filters and empty results. Those checks are not final-version browser/mobile validation.

## Runtime and source files changed
- components/StudioLanding.tsx
- public/insights/premium-pricing-strategy.html
- public/insights/price-your-services.html
- public/insights/raster-vs-vector.html
- public/insights/market-local-business-brevard.html
- public/insights/index.html
- public/insights/calculator.js
- public/insights/search.js
- public/insights/insights.css
- public/price-guide.html
- public/services/small-business-branding-brevard-county.html
- public/services/marketing-plan-small-business-florida.html
- public/sitemap.xml
- public/seo/sitemap-services.xml
- scripts/insights/content.json
- scripts/insights/build.mjs
- scripts/insights/original-premium-pricing.html
- tests/insights.test.ts
- vercel.json
- docs/insights-release-status.md

Editorial content remains editable in scripts/insights/content.json. Regenerate with node scripts/insights/build.mjs.

## Limits and remaining work
The original execution environment failed to reconnect before its larger set of changes was committed. This release was recovered through GitHub. The original local workspace's 113-test result applies to a different, larger implementation and is not substituted for the 104-test result above.

Twelve of the fifteen requested new articles remain to be recovered/completed. The deployed three are service pricing, raster versus vector and local marketing. The premium-pricing article is additional to that requested list.
The two client case studies, two new service guides and silhouette vectorizer from the inaccessible workspace are not included or claimed deployed.
Advanced tracing, Bézier/boolean editing, readable-text BMX pairing, Avery imposition and full production workflows remain incomplete.
Final-version mobile visual testing, full WCAG 2.2 AA conformance, checkout/provider transactions, production-file rendering, hardware and physical print tests remain outstanding.
Core Web Vitals, search rankings, qualified leads, revenue and profit were not measured. No claim is made that the performance targets were achieved.
Keyword/search-intent and competitor research was qualitative. No verified keyword volumes, competitor conversion rates or actual production-cost ledger were available.
GBP, Search Console, GA4 and Bing account integrations were not established or claimed verified.
No prices changed. Any future price changes require approval after cost and comparable-scope research.
