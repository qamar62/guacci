# Guacci Buffet — Website + WhatsApp Automation (demo)

Arabic-first (RTL) Next.js site for **Guacci غواتشي**, an Emirati-managed home buffet caterer in Abu Dhabi, plus a working WhatsApp ordering assistant and an orders dashboard.

| Page | What it shows the client |
|---|---|
| `/` | Luxury home page: hero slider, categories, signature packages, how-to-order, occasions, WhatsApp teaser, best sellers, FAQ |
| `/menu` | Full menu with filters, search, sort, animated grid |
| `/menu/[slug]` | Package page: guest-count pricing, zoom gallery, add to cart, ask on WhatsApp |
| `/cart` | Cart + delivery form → sends a formatted order to WhatsApp **and** logs it in the dashboard |
| `/whatsapp-demo` | **Live bot simulator**: type as a customer, watch replies, quotes, bookings and the "behind the scenes" automation log |
| `/dashboard` | Orders dashboard: KPIs, sales chart, sources, upcoming events, pipeline (moving an order "sends" a WhatsApp update) |
| `/api/whatsapp/webhook` | The real bot endpoint for Evolution API (same engine as the simulator) |

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Demo script for the client meeting (≈5 min)

1. Open `/` in Arabic → scroll the home page → switch to EN and back.
2. Open `/whatsapp-demo` → click **«عزيمة ٣٠ شخص يوم الخميس»** → pick a package → add coffee → evening → type `دبي` (polite rejection) → type `خليفة` → name → **confirm**. Point at the live automation log on the side.
3. Click **لوحة الطلبات** → the new order is at the top → move it to «في الطريق» (customer gets an automatic WhatsApp update).
4. Add the cheese platter to the cart → checkout → WhatsApp opens with the full order → it also shows in the dashboard.

## Where to edit

| What | File |
|---|---|
| Phone, WhatsApp, delivery fee, min order, coupon, hours | `src/lib/site.ts` |
| Delivery areas (bot + checkout) | `src/lib/site.ts` → `deliveryAreas` |
| Menu items, prices, photos, occasions | `src/lib/menu.ts` |
| Bot conversation, wording, flows | `src/lib/bot/engine.ts` |
| WhatsApp gateway (Evolution API) | `src/lib/bot/evolution.ts`, `src/app/api/whatsapp/webhook/route.ts` |
| Optional AI answers (Claude) for free-text questions | `src/lib/bot/ai.ts` |
| Demo orders | `src/lib/orders.ts` |
| Colours & fonts | `src/app/globals.css` (`@theme`) |

## Connect the real WhatsApp number

1. Copy `.env.example` to `.env.local` and fill in `EVOLUTION_API_URL`, `EVOLUTION_API_KEY`, `EVOLUTION_INSTANCE`, `ADMIN_WHATSAPP`.
2. In Evolution API, connect Guacci's number (QR) and set the instance webhook to `https://<domain>/api/whatsapp/webhook` with event `MESSAGES_UPSERT`.
3. Test without WhatsApp:
   ```bash
   curl -X POST http://localhost:3000/api/whatsapp/webhook -H 'content-type: application/json' \
     -d '{"event":"messages.upsert","data":{"key":{"remoteJid":"971500000000@s.whatsapp.net","fromMe":false},"pushName":"Sara","message":{"conversation":"ابي بوفيه لعزومة ٣٠ شخص الخميس"}}}'
   ```
   Without Evolution credentials it runs in dry-run and returns the replies as JSON.
4. Optional: set `ANTHROPIC_API_KEY` so unmatched questions get a short AI answer that uses only Guacci's facts.

## Before going live (placeholders)

- [ ] Replace stock photos (Unsplash IDs in `src/lib/menu.ts` → `IMG`) with Guacci's own Instagram photos in `/public/images`
- [ ] Confirm all prices, packages and dish lists with the client (only the cheese platter AED 500/20 and sandwich tray AED 400/15 came from the client)
- [ ] Testimonials in `Sections.tsx` are **placeholders** — replace with real reviews
- [ ] Stats (500+ events, 40+ dishes), hours, email, coupon `GUACCI10`, payment link domain `pay.guacci.ae`
- [ ] Persist sessions/orders in a database (Postgres/Redis) instead of memory/localStorage
- [ ] Payment link provider (Ziina / Stripe / Network International) and reminder scheduling (n8n or cron)
- [ ] Protect `/dashboard` with a login

## Deploy (CyberPanel + PM2 + Cloudflare Tunnel)

```bash
cd /home/<domain> && git clone <repo> guacci && cd guacci
cp .env.example .env.local   # fill values
npm ci && npm run build
PORT=3001 pm2 start npm --name guacci -- start
pm2 save && pm2 startup
```

vHost conf (above `vhssl`): an `extprocessor guacci { type proxy; address 127.0.0.1:3001 … }` block plus `context / { type proxy; handler guacci }`, keep the acme-challenge context, then `systemctl restart lsws`. Cloudflare Tunnel route → HTTPS → server:443.

Update: `git pull && npm ci && npm run build && pm2 restart guacci`

Or simply deploy to Vercel (the webhook works there too, but use a DB for sessions).
