# Lobbying and The Law — React website

Updated multi-page React/Vite website for Lobbying and The Law (Bangladesh) Company Limited.

## New pages

- `/` — Home
- `/about` — About Us, flagship initiatives, comprehensive services, core strengths and Why Choose Us
- `/llca` — LLCA / Lobbying and the Law Center for ADR, including five ADR panels and B2B/P2P/B2G/Bank dispute segments
- `/ll-cure` — LL-CURE / Lobbying and the Law Company Turnover Research Zone Ecosystem
- `/lobbying` — Lobbying information and public-affairs services
- `/gallery` — Existing gallery with the new Services dropdown integrated

## Navigation

Services is now a dropdown containing LLCA, LL-CURE and Lobbying. The About item is a separate page.

## Hosting

The project remains compatible with Vite, Cloudflare Pages and cPanel/Apache. The existing `_redirects` and `.htaccess` support SPA-style direct URL access.

## Notes on ADR panels

The supplied handwritten reference contains member lists for Panels 1–3 only. Panels 4 and 5 are displayed as roster-pending placeholders rather than inventing names. One ambiguous member entry in Panels 2 and 3 is also marked for confirmation.


## New ADR Platform (development)

A separate Laravel API + Next.js + MySQL platform is being developed without replacing the existing live Vite website.

- Development branch: [staging/adr-platform-foundation](https://github.com/asadcse100/lobbying-law/tree/staging/adr-platform-foundation)
- Product architecture: [platform/PRODUCT-ARCHITECTURE.md](platform/PRODUCT-ARCHITECTURE.md)
- Local setup: [platform/README.md](platform/README.md)
- Laravel API setup and public endpoints: [platform/apps/api/README.md](platform/apps/api/README.md)

The staging branch is the active integration branch. The root Vite website remains the current public site; the ADR API, Next.js platform and private FastAPI AI service are separate runtime components. The AI service retains public-source policy drafting and adds a bilingual public Mediation Information Assistant that reads only published CMS content; it has no case-document access and is disabled until approved. Do not change production until staging, security and business acceptance tests are complete.


## Private AI Research Service
The isolated `apps/ai-service` service supports bilingual internal policy-research drafts from supplied, allowlisted public-source excerpts and a public Mediation Information Assistant grounded in published CMS entries. It is private-network only and cannot browse, publish, send messages, look up cases or process case documents. Human review is mandatory; the public assistant remains disabled by default.
