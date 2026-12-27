# Deploying sattvalife.yoga

The same build (`npm run build` → `dist/`) is published to two hosts:

| Host | URL | Role |
| --- | --- | --- |
| Cloudflare Pages, project `sattvalife-yoga` | **https://sattvalife.yoga** (www redirects to it), also https://sattvalife-yoga.pages.dev | The public site |
| Firebase Hosting, project `sattvalife-yoga` | https://sattvalife-yoga.web.app | Pull request previews, and a backup copy of the live site |

| What happens | When | Workflow |
| --- | --- | --- |
| Build, deploy to Cloudflare Pages, smoke-test https://sattvalife.yoga | Every merge into `master` | [deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml) |
| Build, deploy to Firebase live channel, smoke-test sattvalife-yoga.web.app | Every merge into `master` | [deploy-hosting.yml](.github/workflows/deploy-hosting.yml) |
| A 7-day Firebase preview URL posted on the PR | Every pull request into `master` | [deploy-hosting.yml](.github/workflows/deploy-hosting.yml) |
| Manual redeploy | Actions → pick the workflow → Run workflow | either |

## Repository secrets

| Secret | Used by | How to make it |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | deploy-cloudflare.yml | Cloudflare dashboard → My Profile → API Tokens → Create Token → Custom token, permission **Account › Cloudflare Pages › Edit**, account resources: the account that owns `sattvalife.yoga`. |
| `FIREBASE_SERVICE_ACCOUNT_SATTVALIFE_YOGA` | deploy-hosting.yml | Firebase console → Project settings → Service accounts → Generate new private key; paste the whole JSON. Delete the downloaded file afterwards. |

Add them in GitHub → repository → Settings → Secrets and variables → Actions → New repository secret. Never commit them or paste them in chat. The Cloudflare account ID is not secret and is set in `deploy-cloudflare.yml`.

Manual deploy from a machine with a token (same as CI):

```bash
npm run build
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler@4 pages deploy dist --project-name sattvalife-yoga --branch master
```

Both workflows run the booking-flow tests before deploying, and "Run workflow" goes live only from `master`. The Cloudflare one also checks that the domain serves the build it just made.

**Undo a release:** Cloudflare dashboard → Workers & Pages → `sattvalife-yoga` → Deployments → the previous one → Rollback. Then revert the pull request, or the next merge brings the change back.

**Deploying by hand:** only from an up-to-date `master` that contains `public/_redirects` and `public/_headers`. A build without them drops the old WordPress redirects and the security headers from the domain.

## How the domain is set up (Cloudflare, done 2026-12-01)

The domain is registered at GoDaddy with nameservers on Cloudflare (`aria` / `reese.ns.cloudflare.com`). All DNS is edited in the Cloudflare dashboard, not at GoDaddy.

- `sattvalife.yoga` and `www.sattvalife.yoga`: proxied CNAMEs to `sattvalife-yoga.pages.dev`, both added as custom domains on the Pages project (Cloudflare issues the certificates).
- `www` → apex: a zone Redirect Rule ("www to apex") sends a 301 to `https://sattvalife.yoga` + path, keeping the query string.
- "Always Use HTTPS" is on for the zone.
- `cpanel`, `ftp` and `webmail` used to be CNAMEs to the apex; they now point at `mail.sattvalife.yoga` so they keep reaching the old Bluehost server (162.214.81.12).
- Mail records (MX, SPF, DKIM, DMARC, `mail`, `autodiscover`, SRV) were not changed in the move. Do not change them or the nameservers without the owner. On 2026-12-26 `mail` was set to DNS only with the owner's yes, so mail apps can connect: [docs/MAIL-DNS.md](docs/MAIL-DNS.md).

Rollback to the old WordPress site: in Cloudflare DNS, change the `sattvalife.yoga` record back to `A 162.214.81.12` (proxied). Keep the Bluehost plan until the new site has been live for a couple of weeks.

Old WordPress URLs (`/about-us`, `/terms-and-conditions`, the three blog posts, `/feed`, sitemaps) are 301-redirected to their new pages. The rules exist twice and must be kept in sync: `firebase.json` (Firebase) and `public/_redirects` (Cloudflare Pages). Response headers likewise live in `firebase.json` and `public/_headers`. Every page is its own HTML file in `dist/`; unknown paths get `404.html` with a 404 status on both hosts.

## Before announcing the site

- **Stripe is still in test mode**, so real cards are declined. Follow [docs/STRIPE.md](docs/STRIPE.md).
- **Forms** (contact, newsletter, registration, events) post to the CMS Worker `sattvalife-cms.cbvarshini1.workers.dev`. It currently allows any origin (`Access-Control-Allow-Origin: *`, checked 2026-12-01). Send a test message from the live site and confirm it arrives.
- **Google Search Console:** add `sattvalife.yoga` and submit `https://sattvalife.yoga/sitemap.xml`.

## Cloudflare visitor measurement (owner decision, not changed)

Checked 2026-12-26: Cloudflare Web Analytics is set to automatic setup for `sattvalife.yoga`, so Cloudflare adds its measurement script to every page before any consent. It is not in this repo. The cookies page says analytics load only after consent and are switched off, so the two disagree.

To match the cookies page: Cloudflare dashboard → Web Analytics → `sattvalife.yoga` → Manage site → **Disable**. Then open the site in a private window and check that the page source has no `static.cloudflareinsights.com`. Turning it off stops new page-view figures in Web Analytics; it does not affect the site.
