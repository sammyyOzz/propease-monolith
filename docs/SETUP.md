# PropEase Setup

Everything you need to run PropEase, and where each key comes from.

## Running locally

1. **Server:** `cd server && yarn install && yarn dev` — the API runs on `http://localhost:5000`.
2. **Client:** `cd client && pnpm install && pnpm dev` — the app runs on `http://localhost:3000`.
3. **Redis** must be running before you start the server (default `localhost:6379`).
4. **API docs** (Swagger) are at `http://localhost:5000/api-docs` once the server is running.

## Server environment (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill these in.

| Variable | What it's for |
| --- | --- |
| `PORT` | Port the API listens on. Default `5000`. |
| `MONGODB_URL` | MongoDB connection string (e.g. from MongoDB Atlas → Connect). |
| `JWT_SECRET` | Any long random string. Used to sign login tokens. Keep it secret. |
| `JWT_ACCESS_EXPIRATION` / `JWT_REFRESH_EXPIRATION` | How long logins last, e.g. `30m` and `7d`. |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX_REQUESTS` | Requests allowed per IP per window. Default 100 per 15 min is too low (Messages polls every 15–30s); use about `1000`. |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` | Where Redis runs. Stores refresh tokens, set-password links and the API response cache. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary dashboard → Settings → API Keys. Used to delete uploaded photos/videos. |
| `PAYSTACK_SECRET_KEY` | Paystack dashboard → Settings → API Keys & Webhooks. Use the `sk_test_...` key until you go live. |
| `PAYSTACK_CALLBACK_URL` | Page Paystack sends tenants back to after paying: `<client-url>/payments/callback`. |
| `INSTALLMENT_INTEREST_PERCENT` | Flat interest added to the rent when a tenant pays in installments, e.g. `10`. |
| `RESEND_API_KEY` | Resend dashboard → API Keys. Leave empty to skip emails (they're logged instead). |
| `EMAIL_FROM` | Sender, e.g. `PropEase <notifications@yourdomain.com>`. The domain must be verified in Resend. |
| `ADMIN_NOTIFICATION_EMAIL` | Team inbox that gets an email when a tenant or landlord sends a message. |
| `CLIENT_URL` | The web app's address, used for links in emails, e.g. `https://app.propease.ng`. |
| `EMAIL_PROVIDER` | Which email service to use. Only `resend` for now. |
| `IDENTITY_PROVIDER` | Which identity-check service screening uses. Only `dojah` for now. |
| `DOJAH_APP_ID` / `DOJAH_SECRET_KEY` | Dojah dashboard → Developers → Configuration. Keep the secret key on the server only. |
| `DOJAH_BASE_URL` | `https://sandbox.dojah.io` for testing, `https://api.dojah.io` for real checks. |

## Client environment (`client/.env.local`)

This file is git-ignored, so create it yourself.

| Variable | What it's for |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | The API base URL, including `/api/v1`, e.g. `http://localhost:5000/api/v1`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Same cloud name as the server. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | An **unsigned** upload preset (Cloudinary → Settings → Upload). It must allow images, videos and raw files. |

## Deploying to Render

- **Create:** Render → New → Blueprint → pick this repo. `render.yaml` sets up the API, the web app and Redis.
- **Fill in the blanks:** Render asks for each secret on first deploy. Use the same values as your local `.env` files.
- **URLs:** set `CLIENT_URL`, `PAYSTACK_CALLBACK_URL` and `HOST` on the API, and `NEXT_PUBLIC_API_URL` on the web app, using the `.onrender.com` URLs Render gives you.
- **After changing `NEXT_PUBLIC_*`:** redeploy the web app; these values are fixed at build time.
- **MongoDB Atlas:** under Network Access, allow `0.0.0.0/0` so Render can connect.
- **Free plan:** services sleep after ~15 min idle, so the first request afterwards is slow.

## Paystack

- **Test vs live:** `sk_test_...` keys take test cards only; switch to `sk_live_...` when you go live.
- **Webhook:** in Paystack → Settings → API Keys & Webhooks, set the webhook URL to `<api-url>/api/v1/payments/webhook`.
- **Local testing:** the webhook can't reach `localhost`, but payments still confirm when the tenant returns to the callback page. Use a tunnel (e.g. ngrok) to test the webhook itself.
- **Test cards:** listed in Paystack's docs under "Test Payments".

## Dojah (identity checks)

- **When it runs:** only when an admin clicks "Run identity check" on a screening. Live checks are charged to your Dojah wallet.
- **Sandbox numbers:** NIN `70123456789` and BVN `22222222222` return test data on the sandbox URL.
- **What's stored:** only the last 4 digits of the NIN/BVN and the match result. The full number and photo are never saved.
- **Switching provider later:** add a class in `server/src/services/identity/` that implements `IdentityVerificationProvider`, register it in `index.ts`, and set `IDENTITY_PROVIDER`.

## Resend (emails)

- **Emails sent:** new messages, payment receipts, inspection reports ready, application decisions, payouts sent, and set-password links.
- **Domain:** add and verify your sending domain in Resend before using it in `EMAIL_FROM`.
- **Safe to leave off:** without `RESEND_API_KEY`, nothing is sent and the app works as normal.
- **Switching provider later:** add a class in `server/src/services/email/` that implements `EmailProvider`, register it in `index.ts`, and set `EMAIL_PROVIDER`.

## Speed and caching

- **API cache:** GET responses are cached in Redis for 5 minutes, separately for each logged-in user. The `X-Cache` response header shows `HIT` or `MISS`.
- **Always fresh after changes:** any successful change made through the API clears the whole cache before it responds. Restarting or deploying the API clears it too.
- **Changed data directly in the database?** (e.g. making the first admin) Clear the cache with `redis-cli INCR api-cache:version`, or wait 5 minutes.
- **Dev mode is slower:** `pnpm dev` builds each page the first time you open it. To judge real speed, use `pnpm build && pnpm start`.

## Logo and branding

- **Browser tab icon:** `client/app/favicon.ico`, `icon.png` and `apple-icon.png`. They are made from the mark in `client/public/logo.png`, so remake all three if the logo changes.
- **Navbar logo:** `client/public/logo-transparent.png` (white logo, no background). The navbar recolours it, so keep it white.
- **Changing the landing photo:** the navbar text is dark over the yellow and white over the photo. Set `data-nav-edge` on the photo in `hero.tsx` to where the building starts, as a fraction of the picture's width (0.327 now).

## Light and dark theme

- **How it works:** the app is styled dark-first (`text-white`, `bg-black`, `text-gray-400`...). In light mode `globals.css` swaps those colours (white↔black, grays reversed), so new pages get a light version for free.
- **Keep something dark in both themes:** add the `theme-dark` class (used for text and badges over photos, and the navbar over the landing hero). Solid yellow, red and green buttons already keep their colours.
- **Background texture:** add `bg-texture` to a page background for the rough grain. Leave it off cards.
- **Saved choice:** stored in the browser as `theme` (`light`/`dark`). With nothing saved, the device setting is used. The switch is `components/theme-toggle.tsx`.

## Upgrading an existing database

- **Databases that had invoices before service requests were added:** drop the old invoice index once, or a tenant can't get more than one one-off charge:
  `db.invoices.dropIndex("tenant_1_periodStart_1")`

## Making someone an admin

- **Usually:** an admin opens sidebar → Users and clicks "Make admin". It applies within 30 minutes, or when they next log in.
- **The very first admin** has to be set in the database, then log out and back in:

```js
db.users.updateOne({ email: "person@example.com" }, { $set: { role: "admin" } })
```
