// Deploy this as a Vercel/Netlify serverless function.
// 1. npm install stripe
// 2. Set STRIPE_SECRET_KEY as an environment variable in your hosting dashboard.
// 3. Point CHECKOUT_ENDPOINT in checkout.js at this function's deployed URL
//    (e.g. "/api/create-checkout-session" on Vercel).
//
// This file intentionally has no product database of its own — it trusts the
// slug/tier sent from the cart and recomputes price server-side against the
// same catalog, so a person can't tamper with prices from the browser.

const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const TIERS = {
  poly: { name: 'Polyurethane', multiplier: 1.0 },
  abs: { name: 'ABS Composite', multiplier: 1.35 },
  fiberglass: { name: 'Fiberglass', multiplier: 1.7 },
  carbon: { name: 'Carbon Fiber', multiplier: 2.4 },
  orca: { name: 'Orca Edition (PEEK + Carbon)', multiplier: 3.6 },
};

// Keep this in sync with shop-data.js.
const PRODUCTS = {
  'bmw-m4-widebody': { name: 'BMW M4 widebody kit', base: 2200 },
  'mercedes-c63-widebody': { name: 'Mercedes C63 widebody kit', base: 2350 },
  'audi-rs5-widebody': { name: 'Audi RS5 widebody kit', base: 2300 },
  'infiniti-q60-widebody': { name: 'Infiniti Q60 widebody kit', base: 2100 },
  'mustang-gt-widebody': { name: 'Mustang GT widebody kit', base: 1950 },
  'charger-widebody': { name: 'Charger widebody kit', base: 2000 },
  'supra-gr-widebody': { name: 'GR Supra widebody kit', base: 1900 },
  'gr86-widebody': { name: 'GR86 widebody kit', base: 1650 },
  'nissan-z-widebody': { name: 'Nissan Z widebody kit', base: 2050 },
  'brz-widebody': { name: 'Subaru BRZ widebody kit', base: 1600 },
  'civic-type-r-widebody': { name: 'Civic Type R widebody kit', base: 1700 },
  'grey-company-phone-case': { name: 'Grey Company phone case', base: 38 },
  'phone-case-pro-magsafe': { name: 'Phone case Pro (MagSafe)', base: 48 },
  'laptop-sleeve': { name: 'Laptop sleeve', base: 54 },
  'orca-keychain': { name: 'Orca Edition keychain', base: 22 },
  'sticker-pack': { name: 'Sticker pack', base: 12 },
  'grey-company-cap': { name: 'Grey Company cap', base: 32 },
};

module.exports = async (req, res) => {
  if(req.method !== 'POST'){
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { cart } = req.body;
    if(!Array.isArray(cart) || cart.length === 0){
      res.status(400).json({ error: 'Cart is empty' });
      return;
    }

    const line_items = cart.map((item) => {
      const product = PRODUCTS[item.slug];
      if(!product) throw new Error(`Unknown product: ${item.slug}`);
      const tier = item.tierId ? TIERS[item.tierId] : null;
      const unitAmount = Math.round(product.base * (tier ? tier.multiplier : 1) * 100);
      return {
        quantity: item.qty,
        price_data: {
          currency: 'usd',
          unit_amount: unitAmount,
          product_data: {
            name: tier ? `${product.name} — ${tier.name}` : product.name,
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url: `${req.headers.origin}/checkout.html?success=true`,
      cancel_url: `${req.headers.origin}/checkout.html?canceled=true`,
    });

    res.status(200).json({ url: session.url });
  } catch(err){
    res.status(500).json({ error: err.message });
  }
};
