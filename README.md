# AleXelA Creative Branding Studio

AI-powered branding package generator for small businesses. Enter your business details and receive a complete brand strategy — color palettes, typography, logo concepts, marketing materials, business cards, and more — generated in real time by Google Gemini AI.

**AleXelA Creative Branding Studio** is a Florida-based creative agency (Brevard County / Space Coast) operating under Reconsumeralization LLC. We are your marketing team — digital, print, everything.

## Features

- **AI Brand Strategy Generator** — input your business name, industry, vibe, and audience to receive a full branding package powered by Gemini AI
- **Tiered Pricing** — Budget ($75), Premium ($500), Elite ($2,000), and Custom packages with transparent deliverables
- **76 Components** spanning branding, CRM, analytics, payments, and operations:
  - Brand assets: color palettes, typography studio, logo generator, landing page previews, social profile previews, vinyl sticker generator
  - Client management: CRM, client profiles, consultation wizard, chat intake, intake shuffler, submissions inbox
  - Business tools: contract generator, invoice tracker, revenue projector, payment options (Stripe), grant proposal generator
  - AI tools: AI Studio, brand intelligence, brand consistency checker, attention heatmap, brand memory, brand voice studio
  - Security and governance: Sentinel dashboard, Guardian Council, data sovereignty, provenance dashboard, supply chain auditor
  - Marketing: marketing materials, business cards, sales pitch assistant, video ad generator, brand spokesperson
- **Portfolio Gallery** — auto-detects images from `/public/gallery/` with no code changes needed
- **Live Assistant** — real-time AI chat for brand consultations
- **A/B Variant Testing** — built-in experimentation with variant banners and conversion tracking
- **Serverless API** — Vercel Functions for financial operations, invoicing, Stripe payments, and health checks
- **Mobile-Responsive** — bottom navigation and optimized layouts for mobile devices

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| AI | Google Gemini (`@google/genai`) |
| Auth & Database | Supabase Auth and public FAQs, Firebase for optional Google sync and Firestore |
| Payments | Stripe |
| Animations | Motion (Framer Motion) |
| Icons | Lucide React |
| Hosting | Vercel |
| Testing | Vitest + Testing Library |

## Project Structure

```
├── App.tsx                  # Main application entry
├── components/              # 76 React components
├── services/                # 27 service modules (AI, CRM, payments, security)
├── hooks/                   # Custom React hooks (A/B variants)
├── api/                     # Vercel serverless functions (financial, invoice, stripe)
├── public/                  # Static assets, gallery images, SEO pages
│   ├── gallery/             # Portfolio images (auto-detected)
│   ├── seo/                 # Programmatic SEO pages
│   └── portfolio/           # Portfolio assets
├── types.ts                 # Shared TypeScript interfaces
├── firebase.ts              # Firebase configuration
├── vite.config.ts           # Vite build config with code splitting
├── vercel.json              # Vercel deployment and routing
└── tests/                   # Test suite
```

## Getting Started

### Prerequisites

- Node.js 22+
- A [Google Gemini API key](https://ai.google.dev/)
- Supabase project with email and password authentication
- Firebase project for Google sync and Firestore features
- Stripe account (for payment processing)

### Installation

```bash
git clone https://github.com/AAlexandre00/xela-elite-ai-creative-studio.git
cd xela-creative-branding-studio
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
VITE_API_KEY=your_gemini_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

### Studio access

The public site, consultation, intake, QR profiles, guest checkout, payment returns
and FAQs work without a studio account. Open `/login`, `/dashboard`, `/projects`
or `/?view=dashboard` to enter the studio. The SPA shows a sign-in form until
Supabase verifies a confirmed, non-anonymous user. Expiry and sign-out lock
the workspace. A sign-out applies to the current browser session.

**Supabase configuration**

1. In Authentication, enable Email with Confirm email. For public signup and
   recovery, configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
   The default mail service only sends to members of the project team.
2. In [URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration),
   set the Site URL to `https://alexela-passion-to-profit.vercel.app`. Allow
   `https://alexela-passion-to-profit.vercel.app/dashboard` and
   `https://alexela-passion-to-profit.vercel.app/auth/reset`. Add the same two
   exact paths for any trusted preview origin and for `http://localhost:3000`
   when needed. Use the same browser for the whole PKCE email flow.
3. Set both environment pairs above for the target environment and rebuild.
   The URL and public key must point to the same project. No privileged key
   is needed. Missing configuration closes private routes.
4. After confirming an account and independently verifying its owner, a trusted
   project administrator can set the boolean `app_metadata.studio_admin` to
   `true` for staff. Use a trusted Admin API client and preserve existing
   metadata. Sign in again after role changes. No account receives this role
   by default. Never source roles or billing IDs from editable user metadata.

**Access boundaries**

- Brand generation and billing portal requests require a Supabase bearer token.
  Set `app_metadata.stripe_customer_id` only after independently verifying
  ownership of the Stripe customer. Unlinked accounts cannot open the portal.
- Inbox, CRM, usage, business management and revenue panels require the staff
  role. Invoice and financial functions verify the staff bearer sent in
  `X-Studio-Authorization` and retain Firebase credentials in `Authorization`.
  Firestore rules still govern direct database access. Connect Google separately
  for Firebase sync. Google sync lasts for this tab only.
- Saved project lists use account-specific browser storage. Guest brief drafts
  stay in the current tab. Old unscoped projects remain untouched and are never
  attributed automatically. Local browser storage, including the legacy lead
  log, is readable on the device. Use a trusted browser profile for staff.
  This change does not migrate records or encrypt browser storage.

**Verification**

Run `npm ci`, `npm ci --prefix mcp-server`, `npm run lint`, `npm test` and
`npm run build`. Before release, use an authorized mailbox to confirm signup
and reset links on the intended origin. Verify a saved project survives refresh,
sign-out locks the dashboard, another account has a separate list, and ordinary
accounts cannot open staff panels. Guest requests to protected functions should
return 401 and preflight requests should return 204.

### Homepage FAQs

The landing page starts with bundled public copy. On Vercel, `GET /api/faqs` loads
published rows from `public.studio_faqs` through the Supabase Data API. The function
uses `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` supplied by the Vercel integration.
It needs no privileged key. Local Vite and unconfigured previews keep the bundled copy.

Edit rows in Supabase Table Editor. Set a unique positive `position` to order the
questions and enable `published` when ready. The page shows up to 50 published
questions. Allow one minute for edge caching. The original six answers remain in
the public fallback, so update that copy in code if an answer must be removed everywhere.
For a fresh database, apply the tracked SQL in `supabase/migrations` once.

Verify that `/api/faqs` returns the expected question and answer pairs and that
`/api/health` reports `services.supabase` as true. Health also checks unrelated
server configuration for Firebase, Stripe and Gemini.

### Development

```bash
npm run dev        # Start dev server on http://localhost:3000
npm run build      # Production build
npm run preview    # Preview production build
npm run lint       # TypeScript type checking
npm run test       # Run test suite
```

## Deployment

The project deploys to **Vercel** with automatic builds on push. The `vercel.json` configures:

- SPA routing (all paths rewrite to `index.html`)
- API routes for `/api/financial`, `/api/invoice`, and `/api/stripe`
- Vite as the build framework

## Revenue Model

| Service | Price |
|---------|-------|
| Branding Packages | $75 -- $2,000 |
| SEO Retainers | $149 -- $299/month |
| Google Stack | $99 -- $399 |
| Monthly Retainers | $99 -- $399/month |
| Audio Branding | $49 -- $149 |
| Consulting Sessions | $199 -- $299/session |

## License

Proprietary. All rights reserved by Reconsumeralization LLC.

## Contact

- **Phone:** (321) 375-9685
- **Email:** alexelas.studio@gmail.com
- **Location:** Brevard County, FL (Space Coast)
