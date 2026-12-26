# AGENTS.md

Guide for coding agents and developers picking up this repository. Read [README.md](README.md) first for setup and commands. Last reviewed: 2026-12-26.

## The one rule about branches

- **`master` is the live site.** It is the Vite + React SPA. https://sattvalife.yoga is served by Cloudflare Pages (`.github/workflows/deploy-cloudflare.yml`); Firebase Hosting (`sattvalife-yoga.web.app`, `.github/workflows/deploy-hosting.yml`) gives PR previews and a backup copy. Every push or merge to `master` deploys to both. Work on a feature branch and open a pull request into `master`.
- `legacy-nextjs-cloudflare` holds the earlier Next.js 15 + Cloudflare Workers rewrite (with a Flutter `admin_app/` and a `whatsapp-service/`). It was `master` until 2026-11-25. It is **not deployed and not maintained**; do not port code from it without asking the owner.
- `production-spa` was the live branch before 2026-11-25 and is now frozen. Its full history is merged into `master`. Do not push to it.

## Definition of done for any change

1. `npm run check` passes (ESLint clean, `tsc -b` clean, Vite build succeeds), and `npm run test:e2e` passes if you touched booking, checkout, `config.ts`, `useCmsContent.ts` or the Book buttons.
2. You looked at the affected pages in `npm run preview` at phone width (390px) and desktop width.
3. Copy follows the brand rules below. No stock photos beyond those listed in docs/STOCK-MEDIA.md, no invented reviews, prices or claims.
4. If you changed how static assets are cached or which files the app shell needs, bump `CACHE` in `public/sw.js` (for example `sattvalife-v14` to `sattvalife-v15`), otherwise returning visitors get stale files.
5. If you add or rename a route, update `src/App.tsx`, `src/lib/pageMeta.ts` (without an entry there the URL answers 404), `public/sitemap.xml`, the nav in `src/lib/nav.ts` if it belongs there, and add a 301 in `firebase.json` and `public/_redirects` for any URL that used to exist.

## Architecture

Static single-page app. No server code in this repo.

- **Routing:** `src/App.tsx` (React Router 7). Home is eager; other pages are `lazy()`. The build writes one HTML file per page (`build/page-html.ts`, a Vite plugin) with that page's title, description and link-preview tags from `src/lib/pageMeta.ts`, because WhatsApp, Facebook and similar do not run JavaScript. It also writes `404.html`, so both hosts answer unknown URLs with a real 404; there is no catch-all fallback to `index.html`. Blog posts added in the admin app get their own file on the next build; until then their URL shows the post but answers 404. The 301 redirects from the old WordPress URLs (`/about-us`, blog posts, `/feed`, sitemaps) live in `firebase.json` (Firebase) **and** `public/_redirects` (Cloudflare Pages); headers in `firebase.json` and `public/_headers`. Keep both copies in sync; the redirects preserve Google rankings.
- **Content:** almost all copy is plain data in `src/data/content.ts` (brand, contact, socials, timetable, classes, practices, instructors, reviews, FAQs, celebrations, blog posts). Change copy there, not in JSX.
- **Photos:** `src/data/photos.ts` is a registry of every image slot with its crop ratio and the shot it needs. Slots with `src: null` render a branded plate instead of a gap. Use `<Photo slot="..."/>` (`src/components/Photo.tsx`). Images live in `public/images/`; prefer WebP with a `srcSet`. `tallSrc` is an upright version for phones, `relit` the same picture in other light, `scene` marks a computer-made room. A slot can carry a short silent loop (`footage`, files in `public/video/`), drawn over its still by `src/components/Footage.tsx`.
- **CMS overlay:** `src/hooks/useCmsContent.ts` fetches owner edits from the CMS Worker at `https://sattvalife-cms.cbvarshini1.workers.dev` and overlays them on the defaults in `content.ts` and `config.ts`. If the Worker is down, the bundled defaults show. Public forms (contact, newsletter, registration, events) POST to the same Worker via `src/lib/api.ts`, with a honeypot field and a timeout.
- **Studio edits:** the Worker's `GET /api/site` holds whole blocks of content that the studio has changed. `src/lib/siteEdits.ts` lays them over the arrays and objects of `content.ts` and `photos.ts`, after `src/lib/conform.ts` has checked their shape (anything that does not fit falls back to the built-in value), and keeps a copy in the browser for the next visit. A Worker without `/api/site` changes nothing. Three rules follow:
  - Read `content.ts` and `PHOTOS` inside components and functions, never at the top of a file. A value worked out while a file loads keeps the old text.
  - Keep copy as arrays or objects in `content.ts`. Every one of those is editable without further work; `src/lib/editable.ts` only gives them titles and marks the lists that must keep their exact entries (`FIXED`). The build writes the originals to `/editable.json`, which the admin page reads.
  - Do not put days, places or prices in JSX. `weekInWords` (`src/lib/schedule.ts`) writes the week out from the timetable.
- **Pages Functions** (`functions/`, Cloudflare only): a blog post or service added since the last build has no HTML file, so these answer with its own title, description and picture instead of a 404. Built pages pass straight through. Firebase has no equivalent. Wrangler picks the folder up from the directory it runs in, so deploy from the repository root.
- **Payments:** Stripe Payment Links (hosted checkout, no backend), configured in `src/config.ts`. They are **test-mode** links, which sattvalife.yoga refuses to open (`PUBLIC_HOSTS`; it offers WhatsApp booking instead); the admin app can override them without a redeploy. Successful checkout returns to `/?checkout=success`, which shows `CheckoutNotice`, but only once the redirect is set on each link in Stripe. Full details and the go-live steps: [docs/STRIPE.md](docs/STRIPE.md).
- **Class dates and places:** `src/lib/classDates.ts` reads cancelled dates and places left from the CMS Worker (`GET /api/sessions`) and asks it to hold a place before payment (`POST /api/sessions/hold`). If the Worker does not offer these, the site falls back to the weekly rule in `TIMETABLE` (`content.ts`) with no cancellations or limits. The Worker keeps its own copy of the weekly rule, so change both together. "Add to calendar" adds one class, never a repeating event.
- **Registration:** the form still sends what the live CMS Worker stores; the photo answer travels in `notes`. A version with a required date of birth, guardian details and recorded consents is held back, because the live Worker would silently drop those answers. Release it only together with the new Worker, after the client has reviewed its wording.
- **Analytics:** PostHog, loaded only after cookie consent (`src/lib/consent.ts`, `src/hooks/usePostHog.ts`). Off unless `VITE_POSTHOG_KEY` (a `phc_` project key) is set.
- **Posture Lab is closed to the public** (client, 2026-12-26) and kept for later use with memberships. `isPostureLabOpen()` in `src/config.ts` opens it on localhost and preview addresses only; elsewhere `PostureLabGate` shows a notice, nothing links to it and it is `noindex`. This hides it, it does not lock it: a real lock needs member sign-in. Scoring is in `pose-analysis.ts` (one list of weighted checks per pose, measured in torso lengths; a pose missing a key part cannot count as held), speech in `voice-coach.ts` (must be turned on inside a tap, for iPhones). `e2e/posture-lab.spec.ts` checks both with stick figures and a stand-in speech engine; neither has been checked with a person on a real camera.
- **Posture Lab internals** (`/posture-lab`, `src/pages/PostureLabPage.tsx`, `src/components/posture-lab/`): TensorFlow.js MoveNet runs in a Web Worker (`src/components/posture-lab/pose-worker.ts`) on downscaled webcam frames; joint angles are compared with per-asana targets on the main thread. No video leaves the device. Keep TensorFlow.js imports inside the worker: on the main thread, WebGL inference reads results back synchronously and froze the page (fixed 2026-11-30). The worker tries WebGL, then WASM (SIMD), then CPU. The worker chunk is ~1.3 MB, so keep it off other pages. Copy must present it as a practice aid, not medical advice or a replacement for a teacher. The MoveNet SinglePose Lightning v4 weights (Apache-2.0, Google; float16 conversion from `@vladmandic/human-models`) are self-hosted in `public/models/movenet-singlepose-lightning-4/` and loaded via `modelUrl`. Do not switch back to the library default: it fetches from `tfhub.dev`, which redirects to Kaggle and failed for visitors (fixed 2026-11-30). If the model cannot load, the page stops the camera and shows a retry message rather than pretending to track.
- **PWA:** `public/sw.js` (network-first navigations, stale-while-revalidate for same-origin assets, never touches API/Stripe/analytics) and `public/manifest.json`.
- **UI kit:** `src/components/ui/` is vendored shadcn/ui. ESLint relaxes two rules for that folder only so it can be re-synced with the shadcn CLI; hold the rest of `src/` to the full rules.

## Outside this repo

- **CMS Worker** (`sattvalife-cms.cbvarshini1.workers.dev`) and the **admin app** that edits site content and Stripe links: their source is not in this repository. Ask the owner (GitHub `varshinicb1`) where they live before changing API contracts in `useCmsContent.ts` or `api.ts`.
- **Cloudflare:** the `sattvalife.yoga` zone (DNS) and the Pages project `sattvalife-yoga` live in the owner's Cloudflare account. The CI deploy needs the repo secret `CLOUDFLARE_API_TOKEN` (Pages Edit). DNS layout and rollback: DEPLOYMENT.md.
- **Firebase project:** `sattvalife-yoga` (see `.firebaserc`). Hosting only (previews and backup).
- **Domain:** `sattvalife.yoga`, registered at GoDaddy, nameservers and DNS on Cloudflare. The old WordPress site is still on Bluehost (162.214.81.12), as are mail and cPanel. Email (`info@sattvalife.yoga`) depends on the existing MX/SPF/DKIM records; never change those or the nameservers.

## Brand and content rules (from the client)

- **Look (redesign of 2026-12-26, from the owner's own design):** olive rooms and cream paper, with gold lettering on olive. Headings are Cormorant Garamond bold, text is Inter (the pairing the client suggested; the owner turned down thin Libre Caslon, and Playfair Display with Plus Jakarta Sans), both self-hosted through `@fontsource-variable`. Use `font-display` for anything in the heading face; its size and weight are set once in `src/index.css`. Text on cream is solid dark brown, never faded. Corners are nearly square (2-3px) except the capsule buttons and chips. Rules (thin gold lines) separate things before boxes do. `src/index.css` opens with the building blocks: `.on-dark` turns headings gold and text cream on olive, `.panel` is the one kind of box, `.ruled` a ruled list, `.room` a full-width picture with words on it. Nothing is set in italics; emphasis in a heading is a colour change. Words on a picture are cream, semibold or bolder, on a dark veil: check them on a phone before shipping.
- The home page has two quiet moments in `src/components/Rooms.tsx`: candles that breathe in for four and out for six (with a pause button; still for people who prefer less motion) and bowls that ring when tapped (`src/lib/bowl.ts`, sound made in the browser, never before a tap). The rooms are computer-made pictures; rules in [docs/STOCK-MEDIA.md](docs/STOCK-MEDIA.md).
- Palette: warm cream background, olive green, one warm gold for logo, buttons and capsules (gold capsule on hover), dark brown text rather than black. Logo: the client's original gold lotus (`public/images/lotus.png`, cropped copies `public/images/opt/lotus-mark-*.webp`), used through `LotusMark`. The client asked for the trident to be removed on 2026-12-26: do not bring it back, and do not redraw the lotus.
- Positioning: "Mind-Body Mastery & Purposeful Living - Anywhere in the World". Guiding line: "You don't have to fit yoga. We help yoga fit into your life." Flyer lines: "Reset Lifestyle with Modern Yoga", "Move · Breathe · Be well". Do **not** use "Stop Worrying, Start Living".
- Classes (client, 2026-12-26): Tuesday 6:30-7:30pm in Oadby, and Wednesday 7-8pm in Thurnby. No Thursday class. The hall and postcode are not published anywhere, search markup and calendar files included: the site says "Venue confirmed after payment" while `hall` is empty. Wednesday has no start date, venue or price yet, so `firstDate: null` in `TIMETABLE` lists it without dates or booking; put the start date there (and the price in `CLASSES`) to open it. `e2e/timetable.spec.ts` checks all of this.
- The workplace service has one name everywhere: Corporate Wellness (client, 2026-12-26; it was Sattvalife@Work, which the Stripe product still says).
- The home page introduces the brand before the classes: Sattva, story, purpose and philosophy, the two founders (each photo links to their profile), services, back/belly/breath, the breathing candles, reviews, then the week's classes with the page's one booking button, the bowls, journal and contact. The client found repeated booking buttons pushy, so do not add more.
- **Our Services** is six services in the client's order, all drawn from `SERVICES` in `content.ts`: the menu, home cards, `/services` and each `/services/<slug>`. Corporate Wellness and Special Occasions have their own page components. `/classes` is called "Book a Session" in the menu.
- British spelling. No medical or healing claims (no "detox", "healing", "improves digestion"). Posture Lab text stays in plain words.
- The client asked for real photos and real Google reviews only. On 2026-12-26 the owner allowed free stock in the empty photo slots until real photos arrive: only the files in [docs/STOCK-MEDIA.md](docs/STOCK-MEDIA.md), under the rules there. No made-up testimonials. No prices on celebration/event flyers.
- Social icons in their original brand colours, no white discs, no floating social sidebar. Include Google Reviews.
- Keep: dismissible newsletter popup with consent (shown once per browser, never while booking, paying or in the Posture Lab), a menu bar that stays at the top while scrolling with "Book a Session" in it (it replaced the separate sticky booking bar), a home link always reachable.
- **A filled gold button (`btn-primary`) means booking, and its label is "Book a Session"** (the Monthly Flow and Corporate Wellness plans keep their own labels, because they sell something else). Every other action, form submits included, is `btn-outline`, or `btn-ghost-light` on dark bands. Gold tints on hover, the current page and selected chips stay.
- Social icons live in the footer only. WhatsApp is on the Contact page, in the footer and where someone asks about a class, not in the menu bar; nothing floats over the page.
- The map on the Contact page shows the area only, never a venue, and loads from Google only when tapped, because the Cookies page promises that nothing non-essential loads without a choice.
- Pages people use to get something done, and the policies, use `<PageHero compact>`; the four policies share `src/components/PolicyPage.tsx`. No text under 12px. `e2e/design.spec.ts` checks these rules.
- Spacing is tight and the same everywhere (the owner found the site too empty, 2026-12-26). Use the classes in `src/index.css` (`section-y`, `band-y`, `section-body`, `section-split`, `card-pad`) instead of one-off paddings, and `EnquirySection` for a form with words beside it. Two sections in a row on the same background share one gap, not two. Do not leave a card or column half empty on wide screens.
- Do not publish personal phone numbers. The public WhatsApp number is the one in `CONTACT` in `content.ts`.

## Deploy status (2026-12-26)

See [DEPLOYMENT.md](DEPLOYMENT.md) for the steps.

- https://sattvalife.yoga serves `master` from Cloudflare Pages (first deployed by hand from a session on 2026-12-01; `www` 301s to the apex). The old WordPress site no longer answers on the domain.
- Since 2026-12-26 GitHub Actions starts no jobs: the owner's GitHub account is locked for billing. Until that is fixed no merge deploys anything, to either host. The 2026-12-26 releases (PRs 13 to 18, 22, 24 and 25) were tested and deployed to Cloudflare Pages by hand, with the command in DEPLOYMENT.md. The Firebase copy still shows the older site.
- After billing is fixed, the Cloudflare workflow also needs the repository secret `CLOUDFLARE_API_TOKEN`.

## Open work

Needs the owner or client:

- Fix GitHub billing, then add the `CLOUDFLARE_API_TOKEN` repository secret (above).
- Mail: `mail.sattvalife.yoga` is a *proxied* Cloudflare record, so mail apps cannot connect to it. The drafted change and its undo are in [docs/MAIL-DNS.md](docs/MAIL-DNS.md). It is a mail record, so agents must not change it without the owner's yes.
- Stripe live switch: the client's steps are in [docs/STRIPE.md](docs/STRIPE.md). Until live links are in place, sattvalife.yoga offers WhatsApp booking instead of a payment page that declines real cards.
- Send a test form from https://sattvalife.yoga and confirm it arrives. (The CMS Worker answers CORS with `Access-Control-Allow-Origin: *`, checked 2026-12-01, so no allow-list change is needed.)
- Add the domain to Google Search Console and submit `/sitemap.xml`.
- Content still missing: TikTok and YouTube URLs (`SOCIALS` in `content.ts`), real photos for the first screen, sound bath and private sessions (slots marked `stock` in `photos.ts`) and the weekly classes (`src: null`). The admin app's "pose image" is no longer shown: the Back, Belly and Breath cards are text only.

Engineering backlog:

- Automated tests (`e2e/`) cover booking, timetable, layout rules, menu and services, and the Posture Lab logic.
- Posture Lab worker chunk is ~1.3 MB; `@tensorflow/tfjs`, `@tensorflow/tfjs-backend-webgpu` and `@mediapipe/pose` in `package.json` are no longer imported and could be removed.
- Premium Posture Lab tier (Firebase Auth + Stripe subscription) was assessed on 2026-11-14 and not started. The student-built posture code the client sent must not be deployed as-is, and needs a written IP licence from its authors before any commercial use.
- `take_screenshots.cjs` and `deploy.ps1` are the owner's local Windows helpers (hard-coded Windows paths). CI is the supported deploy path.
