# Build brief — Guacci Buffet demo

**Client:** Guacci غواتشي (@guacci_buffet, 38.5K followers) — Emirati-managed home buffet catering, delivery within Abu Dhabi city only. Orders today come by WhatsApp +971 50 331 2171.

**Goal:** win the client in one meeting with (1) a luxury Arabic-first website they don't have yet and (2) a WhatsApp automation they asked for, shown working live.

## Website
- Next.js (App Router, TypeScript), Tailwind v4, Framer Motion. Arabic + RTL by default, one-click English.
- Brand from the logo: black, gold, cream; El Messiri (Arabic display), Cairo (text), Cinzel (GUACCI wordmark).
- Pages: home, menu (filters/search/sort), package detail (guest-count pricing), cart → WhatsApp checkout.
- Known prices: cheese platter AED 500 / 20 guests, mixed sandwich tray AED 400 / 15 guests. The rest are realistic placeholders.
- Signature motion: clip-path hero slider with Ken Burns, masked headline reveals, gold marquee, parallax collage, counters, animated "how it works" line, spring tabs, cart badge bounce.

## WhatsApp assistant
- One engine (`src/lib/bot/engine.ts`) used by both the browser simulator and the real webhook (Evolution API).
- Understands a full first message ("أبي بوفيه لعزومة ٣٠ شخص يوم الخميس") → occasion, guests, date.
- Flow: occasion → guests → 3 priced packages → coffee-corner upsell → date (24h notice check) → time → area (rejects Dubai/Sharjah politely) → name → summary → confirm.
- On confirm: order number, deposit link, admin WhatsApp alert, day-before reminder and review request scheduled.
- Also: menu browsing, order tracking (GB-xxxx), delivery areas, human handoff, Arabic/English auto-switch, website-order recognition, optional Claude fallback.

## Dashboard
- KPIs, daily sales, order sources, upcoming events, 5-stage pipeline; moving an order shows the WhatsApp update the customer would receive.
