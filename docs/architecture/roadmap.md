# Roadmap and status

Source of truth for scope is `spec.md` (priorities in section 15, acceptance in section 13). This file tracks what is done, what is being fixed and what is open.
Status values: **done** (tested), **partial**, **open**, **blocked** (needs a decision or access).

## Defects found in the audit (before this pass)
| # | Problem | Why it matters | Phase |
|---|---|---|---|
| D1 | A returned (RECEIVED) item can be returned again; each receive restocks again | Phantom stock, oversell | 1 |
| D2 | Two simultaneous return requests for the same item both pass the "already open" check | Duplicate returns | 1 |
| D3 | OTP attempt limit is check-then-increment, so parallel guesses can exceed 5 | Account takeover odds | 1 |
| D4 | Guest order lookup (number + phone) has no per-target throttle; numbers are sequential | Address and name leak for anyone whose phone is known | 1 |
| D5 | Behind a proxy the limiter trusts `X-Forwarded-For` blindly, or sees only the proxy's IP | Limits can be bypassed or shared by everyone | 1 |
| D6 | Access tokens of deleted or suspended customers keep working until expiry | Stale access | 1 |
| D7 | Mock payment webhook route exists even when the real provider is configured | Needless attack surface | 1 |
| D8 | AuditLog rows and order items can be edited or deleted in SQL | Spec 3.10 #5, audit integrity | 1 |
| D9 | No stored record of pickup confirmation | Spec 3.10 #10 | 1 |
| D10 | Audit actor is a display name, not an account id | Cannot attribute actions reliably | 1 |
| D11 | Order totals are not constrained to add up | Corrupt money data | 1 |
| D12 | Schema is applied with `prisma db push`, no migration history | Unsafe for production changes and data | 2 |
| D13 | Passwords hashed with scrypt; spec says Argon2id | Spec deviation | 2 |
| D14 | No backup or restore procedure tested | Acceptance #17 | 2 |
| D15 | Bill OS: no outbound/offline adapter, no STOCK_TRANSFERRED or STOCK_SNAPSHOT_SUBMITTED events | Acceptance #5, #6 | 3 |

## Phases
1. **Security and data integrity** (D1 to D11). Test first; each fix has a regression test that failed before.
2. **Production data safety**: migration baseline, Argon2id with rehash on login, backup/restore script and test, CI migration check.
3. **Bill OS integration**: remaining event types, reference adapter with durable outbox and backoff, acceptance tests from spec 4.6.
4. **Commerce completeness**: server-side cart and wishlist, order notes, shipments and courier abstraction, promotions.
5. **Notifications and observability**: SMS and email provider abstraction, error monitoring, reports.
6. **UI improvements** across shop and back-office.
7. **Release readiness**: staging, monitoring, restore drill, sign-off checklist. Mobile apps (spec epic 13) are a separate project and are not started.

## Status log
Updated at the end of each phase (see bottom of this file).

### Phase 1: security and data integrity. DONE (103 API tests, typecheck clean)
Regression tests: `apps/api/test/phase1.e2e.test.ts`, `apps/api/src/common/security.test.ts`. Ten of the twelve new tests failed on the audited code.
D2 (parallel returns) and D3 (parallel OTP guesses) did **not** fail before the fix, because the race could not be provoked in the test setup. Both were
check-then-act by inspection and are now structurally safe (order row lock; atomic attempt claim), so their tests are guards, not proof of a past failure.

| # | Fix |
|---|---|
| D1 | Items with a REQUESTED, APPROVED or RECEIVED return cannot be returned again. Restock movement key is per order item (`return-item:<id>`), so stock cannot be added twice even if a second return row exists (`ALREADY_RESTOCKED`). |
| D2 | Return creation locks the order row and re-checks inside the transaction. |
| D3 | Each OTP guess first claims one of 5 attempts atomically. |
| D4 | Failed order lookups are counted per phone (10 per 15 min) and per client IP (40 per 15 min) in Postgres (`RateCounter`), shared by order tracking, documents, cancel, payments and returns. 429 carries `Retry-After`. Set `LOOKUP_FAIL_LIMIT_PHONE`/`_IP` to tune. |
| D5 | `TRUST_PROXY` is a hop count (0 = none). The shop and back-office middleware forward the visitor IP in `x-real-client-ip` with `x-internal-auth` (`INTERNAL_PROXY_SECRET`); the API ignores the header without the secret. Verified through the real web proxy: separate limits per visitor, spoofing ignored. Behind Cloudflare set `TRUST_CF_HEADER=1` on web and admin. **Caveat:** the `onrender.com` URLs bypass Cloudflare, so a visitor reaching them directly could choose their own `CF-Connecting-IP`; keep the Render URLs private or add Authenticated Origin Pulls. |
| D6 | The request pipeline checks the customer is ACTIVE (15 s cache, cleared at once on account deletion in the same process). |
| D7 | `/webhooks/payments/mock` answers 404 unless the mock provider is configured. |
| D8 | Triggers: AuditLog is append-only; order lines cannot be updated or deleted once the order leaves PENDING_PAYMENT. |
| D9 | `PickupConfirmation` table; a trigger refuses COLLECTED without one; the collect step writes it. |
| D10 | Audit actors are `Name#accountId`. Older rows keep the old format. |
| D11 | `order_total_adds_up` CHECK (added NOT VALID so existing rows are never rewritten or rejected; new and changed rows are enforced). |

Remaining risks after phase 1: rate limiter for the general buckets is still per process; the 15 s user-status cache means a suspension takes up to 15 s to bite on other instances.

### Phase 2: production data safety. DONE (113 API tests)
- **D12 migrations:** `prisma/migrations` holds a baseline and the integrity rules (triggers, CHECKs, sequences). `prisma/setup.ts` runs `migrate deploy` and baselines an old `db push` database without touching data. The API tests now build their database from the migrations. `pnpm db:migration <name>` creates the next one on a shadow database. `test/migrations.test.ts` proves: no drift between schema and migrations; empty database fully built; legacy database baselined with data intact. `constraints.sql` was folded into migration 2 and removed.
- **D13 Argon2id:** `@node-rs/argon2` (19 MiB, 2 passes). New passwords use it; scrypt hashes verify and are upgraded at the next successful login; unknown emails now take the same time as wrong passwords.
- **D14 backup and restore:** `deploy/backup.sh` (AES-256 encrypted, checksum) and `deploy/restore.sh` (empty targets only). `test/backup.test.ts` restores a real backup and checks data, triggers and constraints survive; wrong passphrase, damaged file and non-empty target are refused.
- Not done: no scheduled backup job (needs the host's cron or Render cron job, which costs money), no off-site storage (needs an account), and **no restore drill against production data** (there is none yet). These are launch gates.

### Phase 3: Bill OS integration. DONE on this side (127 API tests, 11 ledger tests, 4 contract tests)
- **Contract:** added `STOCK_TRANSFERRED` (atomic between two locations, quarantined if source would drop below reserved, destination unknown or same) and `STOCK_SNAPSHOT_SUBMITTED` (compared with the ledger; differences stored in `StockReconciliation` and shown in the back-office, **never applied automatically**). The reference ledger in `packages/inventory-core` models both.
- **Reference adapter:** `integrations/bill-os-adapter`: durable SQLite outbox (written before any network call, same event id on every retry, exponential backoff with jitter, `rejected` events stay visible and can be requeued), HTTP client, flush loop, README describing what Bill OS must do.
- **Silent POS (spec 4.5):** `IntegrationHeartbeat`; after `POS_STALE_AFTER_MINUTES` (30) without contact, `POS_STALE_EXTRA_BUFFER` (1) extra unit per variant is withheld from online availability and from reservations, lifted when the POS reports again. The back-office shows a warning banner.
- **Acceptance (spec 4.6)** is automated in `test/billos-adapter.e2e.test.ts`: sale emitted; duplicates do not double-deduct; offline sales survive and sync with backoff; a lost response does not double-deduct; unknown SKUs are quarantined and visible on both sides; reconciliation reports without overwriting; transfers; silent-POS hold; no DB coupling.
- **Migrations:** legacy `db push` databases are now matched against each migration prefix and baselined at the right point (re-runnable SQL migrations are marked with an `IDEMPOTENT` file and re-run so triggers exist); a database matching no known state is refused untouched.
- **Not done / needs Bill OS owners:** the adapter must be embedded in the actual Bill OS Windows application and tested against its real sales flow. That is spec item 1 ("feasibility and contract") and cannot be validated from this repository. Until then the commerce side is ready and the contract is frozen at schema_version 1.

### Phase 4: commerce completeness. DONE (API tests below)
- **Promotions:** percent or flat coupons with minimum, cap, dates, total and per-phone limits. The discount is spread over lines by value; tax and GST invoices follow what was paid; free-shipping and COD limits use the discounted subtotal; a coupon row lock stops the last use being taken twice; cancelling gives the use back. Back-office page, checkout box, order and invoice lines. `COUPON_*` errors say why a code failed; an unknown code never silently charges full price.
- **Shipments:** carrier, tracking number, https-only tracking link, status history, one active shipment per order, rebook after failure; customer sees courier details without staff names. Courier APIs are an interface (`CourierProvider`) with only the manual provider: **live AWB booking and tracking pulls need each courier's contract credentials and are not built.**
- **Order notes** (staff only), **server cart and wishlist** (merge at sign-in, per-change sync from the storefront, verified across two browser contexts in `tests/e2e/account.mjs`).
- **Fixed on the way:** an order placed before its product had an HSN could never be invoiced; the invoice now uses the product's current HSN for such lines.

### Phase 5: notifications and observability. DONE on this side
- **Outbox:** `Notification` rows are written in the same transaction as the order change; a worker sends with leases, backoff (1, 5, 30, 120, 360 min) and gives up visibly (FAILED) for a manager to retry. Customers are told about confirmation, dispatch, ready for pickup, delivery or collection, cancellation and refunds; never about internal steps or an unpaid order that merely lapsed.
- **Providers:** MSG91 (OTP and Flow) and Resend, tested against fakes; `log` for development. Sign-in codes now go out by SMS; if sending fails the customer is told (503), no code is left pending and the attempt is not counted against the hourly limit; production with the `log` provider refuses rather than pretends.
- **Monitoring:** unexpected 5xx errors go to Sentry's envelope API when `SENTRY_DSN` is set (scrubbed of phone numbers, tokens and connection strings, capped at 30/min).
- **Reports:** sales by day, category and top products, with CSV; returns count; GST report from before.
- **NOT verified against the live services:** MSG91 (needs the account, DLT-registered templates and sender), Resend (needs a verified sending domain) and Sentry. Until `SMS_PROVIDER=msg91` is set, shopper sign-in does not work in production (guest checkout does).

### Phase 6: UI. DONE for what was in scope
Coupon box and discount lines (checkout, order, invoice), optional email at checkout, state selector and optional GSTIN, courier tracking on the order page, signed-in bag and wishlist sync, and back-office screens: Promotions, Messages, Reports, GST report, shipment and notes cards, stock-count reconciliation and POS-silence banner. Accessibility scan (`tests/e2e/a11y.mjs`) finds no WCAG 2.1 A/AA problems on 14 shop pages at desktop and mobile and 13 back-office pages. Browser security headers with a Content-Security-Policy are checked in a real browser (`tests/e2e/csp.mjs`).
Not done: a redesign or new photography (the photos are stock), editing product images and descriptions from the back-office, dark theme.

### Phase 7: release readiness. TOOLING DONE, LAUNCH GATES OPEN
`release-checklist.md` maps spec sections 13 and 14 to evidence and lists what is still open. Added `pnpm --filter @rashem/api integrity` (read-only reconciliation of stock, payments, refunds, invoices, numbering and messages), concurrency tests (40 buyers for 6 units; online against showroom sales; dispatch under load), encrypted backup and restore with tests, CI running all of it.
Open and not doable from the repository: staging environment, uptime alerting and on-call, the real Bill OS integration, live Razorpay/MSG91/Resend/Sentry verification, independent penetration test, legal text, real catalogue and photos, mobile apps.

## Final verification (this pass)
Typecheck clean. API 178 tests, ledger 11, contract 4, all passing against a real Postgres built from the migrations. `pnpm audit`: no known vulnerabilities (production and dev). Both apps build. Browser: smoke 12/12, signed-in sync, CSP, accessibility, all passing.

## Residual risks, most important first
1. **Hosting auto-deploys this branch.** The Render services track `claude/dazzling-hawking-ovjfwq` with auto-deploy on, so every push builds and redeploys the shop and back-office (and tries the API). Until `DATABASE_URL` is set on the API service it cannot start, so no migration has run against any hosted database. Once it is set, every push will apply migrations to that database. Consider turning auto-deploy off (Render > service > Settings > Build & Deploy) so releases are a decision.
2. Real money paths (Razorpay, MSG91, Resend) are tested against fakes only.
3. General rate limiting is per process; fine for one instance.
4. The `onrender.com` addresses bypass Cloudflare; see D5.
5. A 15 second cache means a suspended customer may keep access that long on another instance.
6. Courier APIs and the Bill OS embedding are the two largest pieces of unbuilt integration work.

### Responsive pass (2026-11-19)
`tests/e2e/responsive.mjs` loads 16 shop pages and 15 back-office pages at nine screen sizes (320, 375, 414, 667 landscape, 768, 1024, 1366, 1920, 2560 px) and measures sideways scrolling, content cut off at the edge, tap targets under 32px on touch screens, and text under 12px. First run: 243 of 279 checks had problems. After the fixes: **0 of 279**, verified together with the smoke test, CSP check and WCAG scan.
Fixes: product and category grids step from 2 to 6 columns (2, 3 at 600px, 4 at 1000px, 5 at 1700px, 6 at 2200px); page width grows on large monitors (up to 2000px) instead of leaving empty margins; headings scale smoothly; every control is at least 44px on touch screens; the bag drawer and side menu use dynamic viewport height so a phone's moving address bar cannot hide the bottom; short landscape phones lose the announcement bar and get a slimmer header; badges stack on the photo on small phones. Back-office: hidden table labels and unconstrained grids no longer stretch the page on phones (list pages, dashboard, order page); text is never under 12px; wide screens cap content at 1920px.
Run it with the three apps up: `node tests/e2e/responsive.mjs [screenshot-dir]` (about seven minutes). It is not in CI because of its length.
**Not yet live:** these are committed to the branch only. `jafson-web` and `jafson-admin` on Render still run the earlier build until they are deployed.

## Storefront speed and design pass (Nov 2026)
- Done: CMS-driven 3D hero, tilt cards, marquee, gallery (swipe, zoom, video), responsive `srcset` images with blur-up, cached public data with stale fallback, announcement and pages from the back office, CSP `media-src`.
- Measured on slow 4G, phone, 4x CPU slowdown, local API (before to after): home LCP 11.6s to 5.7s and 2.4MB to 1.0MB; collection LCP 5.4s to 1.7s; product LCP 3.2s to 2.9s. CSP and smoke journeys pass.
- Not done: service worker and offline page, `/search` route, a11y and responsive audits re-run on the new home, browser journey for admin upload to shop, `Drawers` thumbnails still use plain images, docs for object storage setup.
- Deploy needed (owner approval): jafson-api (applies the additive media and CMS migration), jafson-web, jafson-admin.

## Rebrand to RASHEM ROOH (Dec 2026)
- Done in code: logos (SVG), tokens, fonts, hero and Kids styling, footer, titles, manifest, emails and SMS text, invoices, slips, hang tags, default pages and home content, authenticator label, new migration `20261221000001_rashem_rooh_brand` (default brand plus renaming products branded exactly "RASHEM ROOH"). API tests 212 of 212 pass.
- Needs owner approval to take effect: deploy of jafson-api (runs the migration, which updates demo product rows), jafson-web and jafson-admin.
- Needs owner input: real contact details (email, Instagram, store towns, website address), domain and Render/Cloudflare names (`jafson*`), the stock-location code, GSTIN/CIN.
- Not re-run after the rebrand: browser audits (a11y, responsive, csp, smoke, perf).

## Coming soon for Men and Kids, brand kit pass (Dec 2026)
- Done: Coming soon pages, API-level hiding of Men and Kids products, back-office switch, branded order emails, tests (`coming-soon.e2e.test.ts`).
- Open: a Women collection (API enum, categories, admin editor) is needed before the shop has anything to sell; until then every product list is empty by design.

## Women collection (Dec 2026)
- Done: Women collection end to end, nine demo products, tests (API 214 pass, smoke journey now buys from Women), docs.
- Open: real Women products, photography and the size chart; the production seed only adds the demo Women products if `ALLOW_DEMO_CATALOGUE=1` is still set on the API (it is today), so a deploy will insert them.
