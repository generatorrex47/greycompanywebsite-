import { findProduct, TIERS } from './shop-data.js';
import { getCart, lineItemPrice, cartTotal, initCartDrawer } from './cart.js';
import { initBurger } from './page-common.js';

/* Set this to your deployed serverless endpoint (see /api/create-checkout-session.js
   and README.md) to make the Pay button live. Left blank, the button explains what's
   missing instead of failing silently. */
const CHECKOUT_ENDPOINT = '';

function formatUSD(n){ return '$' + n.toLocaleString('en-US'); }

function renderLines(){
  const cart = getCart();
  const linesEl = document.getElementById('checkout-lines');
  const totalEl = document.getElementById('checkout-total');

  if(cart.length === 0){
    linesEl.innerHTML = '<p style="color:var(--grey-400); padding:20px 0;">Your cart is empty. <a href="automotive.html" style="color:var(--sky-soft)">Browse the shop</a></p>';
    totalEl.textContent = formatUSD(0);
    return;
  }

  linesEl.innerHTML = cart.map(item => {
    const product = findProduct(item.slug);
    const tier = item.tierId ? TIERS.find(t => t.id === item.tierId) : null;
    const price = lineItemPrice(item);
    return `
      <div class="cart-line">
        <div class="cart-line__info">
          <span class="cart-line__name">${product.name} ${tier ? `— ${tier.name}` : ''}</span>
          <span class="cart-line__price">${formatUSD(price)} × ${item.qty}</span>
        </div>
        <div class="cart-line__qty"><span>${formatUSD(price * item.qty)}</span></div>
      </div>`;
  }).join('');

  totalEl.textContent = formatUSD(cartTotal());
}

async function handlePay(){
  const cart = getCart();
  if(cart.length === 0) return;

  if(!CHECKOUT_ENDPOINT){
    document.getElementById('checkout-note').style.color = 'var(--sky-soft)';
    return;
  }

  const btn = document.getElementById('stripe-pay');
  btn.disabled = true;
  btn.textContent = 'Redirecting to Stripe…';

  try {
    const res = await fetch(CHECKOUT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart }),
    });
    const data = await res.json();
    if(data.url){
      window.location.href = data.url;
    } else {
      throw new Error('No checkout URL returned');
    }
  } catch(err){
    btn.disabled = false;
    btn.textContent = 'Pay with Stripe';
    document.getElementById('checkout-note').textContent = 'Checkout is not connected yet — see README.md for setup.';
  }
}

renderLines();
initCartDrawer();
initBurger();
document.getElementById('stripe-pay').addEventListener('click', handlePay);
