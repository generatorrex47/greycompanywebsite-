# The Grey Company — site

Static, no-build site. Open `index.html` directly, or serve the folder
with any static host (Netlify Drop, Vercel, GitHub Pages all work).

## Pages

- `index.html` — homepage, three.js hero (globe + satellites)
- `automotive.html` — Orca Edition shop (11 platforms × 5 material tiers)
- `accessories.html` — accessories shop
- `product.html?slug=...` — shared product detail page for both shops
- `checkout.html` — cart summary + Stripe handoff
- `webdev.html` — web/app dev pricing
- `ai-automation.html` — AI automation pricing + consult booking
- `aerospace.html` — coming soon page

## Background videos

The automotive, accessories, and aerospace pages each expect a looping
muted `.mp4` in `assets/video/`:

- `assets/video/automotive-hero.mp4`
- `assets/video/accessories-hero.mp4`
- `assets/video/aerospace-hero.mp4`

Drop your own footage in with those exact names. If a file is missing,
the hero falls back to the same ambient gradient used on the homepage —
nothing breaks, it just won't have motion until you add the clip.

## Cart

`cart.js` keeps the cart in `localStorage` (key `greyco_cart_v1`), shared
across every shop page. `shop-data.js` is the single source of truth for
products, prices, and (for automotive) material-tier multipliers.

## Making Stripe checkout live

The checkout page is fully built on the front end but needs two things
to actually charge a card, since Stripe requires a server to create a
Checkout Session (no legitimate client-only way to do this safely):

1. **Deploy the serverless function** in `api/create-checkout-session.js`
   to Vercel, Netlify Functions, or similar. It needs the `stripe` npm
   package and a `STRIPE_SECRET_KEY` environment variable set in your
   hosting dashboard (from your Stripe Dashboard → Developers → API keys).
2. **Point the front end at it** — open `checkout.js` and set
   `CHECKOUT_ENDPOINT` to your deployed function's URL (e.g.
   `/api/create-checkout-session` on Vercel, since it auto-routes
   anything under `/api`).

Until both of those are done, the Pay button explains what's missing
instead of silently failing.

The function recomputes prices server-side from its own copy of the
catalog (kept in sync with `shop-data.js`) rather than trusting whatever
the browser sends, so cart totals can't be tampered with from the client.
