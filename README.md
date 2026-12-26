# Sattvalife Yoga website

The public website for **Sattvalife Yoga** (Amisha Soni, Leicester UK): classes, celebrations and events, corporate wellness, teachers, reviews, blog and registration. A browser-based Posture Lab is included but closed to the public.

| | |
| --- | --- |
| Live today | https://sattvalife-yoga.web.app (Firebase Hosting) |
| Target domain | https://sattvalife.yoga (still serves the old WordPress site until DNS is switched, see [DEPLOYMENT.md](DEPLOYMENT.md)) |
| Branch | `master` is the live site. Every merge into `master` deploys. |
| Stack | Vite 7, React 19, TypeScript 5.9, Tailwind CSS 3, shadcn/ui, framer-motion, React Router 7 |

## Quick start

Needs Node.js 22 (CI uses 22; 20 also works) and npm.

```bash
npm ci              # install exact locked dependencies
npm run dev         # dev server on http://localhost:3000
npm run check       # lint + type-check + production build (run before every PR)
npm run preview     # serve the built dist/ locally
```

No environment variables are required. Optional ones are listed in [.env.example](.env.example).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload |
| `npm run lint` | ESLint (must be clean) |
| `npm run build` | `tsc -b` type-check, then Vite build into `dist/` |
| `npm run check` | `lint` then `build`. This is the project's test gate. |
| `npm run test:e2e` | Build, then Playwright smoke tests of the booking and Stripe payment flow (phone + desktop). Runs in CI before every deploy. |
| `npm run preview` | Serve `dist/` as production would |
| `npm run deploy` | Manual build + Firebase deploy from your machine (needs `firebase login`). Normally CI does this; for the Cloudflare deploy see DEPLOYMENT.md. |

Automated tests cover the booking and payment flow only (`e2e/`, Stripe stubbed). First run on a new machine: `npx playwright install chromium`. For everything else, `npm run check` plus a click-through in `npm run preview` is the verification.

## Deployment

Automatic through GitHub Actions on every merge into `master`:

- [.github/workflows/deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml): build, booking-flow tests, deploy to Cloudflare Pages (project `sattvalife-yoga`), which serves **https://sattvalife.yoga**, then smoke-test the domain. Needs the secret `CLOUDFLARE_API_TOKEN`.
- [.github/workflows/deploy-hosting.yml](.github/workflows/deploy-hosting.yml): build, booking-flow tests, deploy to Firebase Hosting (https://sattvalife-yoga.web.app). On pull requests it posts a 7-day Firebase preview URL. Needs the secret `FIREBASE_SERVICE_ACCOUNT_SATTVALIFE_YOGA`.

Secrets, the Cloudflare DNS layout, rollback and the go-live checklist are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Where things live

```
src/
  App.tsx            routes (React Router); pages other than Home are lazy-loaded
  config.ts          Stripe defaults (TEST-mode Payment Links); see docs/STRIPE.md
  data/content.ts    all site copy: classes, timetable, reviews, FAQs, blog, contact
  data/photos.ts     photo slot registry (which real photo goes where)
  pages/             one file per route
  sections/          homepage and shared page sections, Navbar, Footer, Layout
  components/        site components; components/ui/ is vendored shadcn/ui
  components/posture-lab/  in-browser pose detection (TensorFlow.js MoveNet)
  hooks/useCmsContent.ts   overlays owner edits from the CMS Worker
  lib/api.ts         form submissions to the CMS Worker
public/              static files, images, sitemap.xml, rss.xml, sw.js (service worker)
e2e/                 Playwright smoke tests (booking + Stripe flow)
docs/STRIPE.md       how payments work, what is verified, go-live steps
docs/MAIL-DNS.md     drafted mail record change and its undo (not applied)
firebase.json        hosting config, 301 redirects from old WordPress URLs, headers
```

For coding agents and new developers, read [AGENTS.md](AGENTS.md) next. It covers conventions, external services, history and open work.
