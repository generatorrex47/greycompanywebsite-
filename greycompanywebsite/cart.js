import { findProduct, TIERS } from './shop-data.js';

const CART_KEY = 'greyco_cart_v1';

export function getCart(){
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch(e){
    return [];
  }
}

function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartBadge();
  renderCartDrawer();
}

export function addToCart(slug, tierId, qty){
  const cart = getCart();
  const existing = cart.find(i => i.slug === slug && i.tierId === (tierId || null));
  if(existing){
    existing.qty += qty;
  } else {
    cart.push({ slug, tierId: tierId || null, qty });
  }
  saveCart(cart);
}

export function setQty(index, qty){
  const cart = getCart();
  if(qty <= 0){
    cart.splice(index, 1);
  } else {
    cart[index].qty = qty;
  }
  saveCart(cart);
}

export function removeFromCart(index){
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}

export function lineItemPrice(item){
  const product = findProduct(item.slug);
  if(!product) return 0;
  if(item.tierId){
    const tier = TIERS.find(t => t.id === item.tierId);
    return Math.round(product.base * (tier ? tier.multiplier : 1));
  }
  return product.base;
}

export function cartTotal(){
  return getCart().reduce((sum, item) => sum + lineItemPrice(item) * item.qty, 0);
}

export function cartCount(){
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function formatUSD(n){
  return '$' + n.toLocaleString('en-US');
}

export function renderCartBadge(){
  const badge = document.getElementById('cart-badge');
  if(!badge) return;
  const count = cartCount();
  badge.textContent = count > 0 ? String(count) : '';
  badge.style.display = count > 0 ? 'flex' : 'none';
}

export function renderCartDrawer(){
  const body = document.getElementById('cart-drawer-body');
  const footer = document.getElementById('cart-drawer-footer');
  if(!body || !footer) return;

  const cart = getCart();
  if(cart.length === 0){
    body.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    footer.innerHTML = '';
    return;
  }

  body.innerHTML = cart.map((item, i) => {
    const product = findProduct(item.slug);
    if(!product) return '';
    const tier = item.tierId ? TIERS.find(t => t.id === item.tierId) : null;
    const price = lineItemPrice(item);
    return `
      <div class="cart-line" data-index="${i}">
        <div class="cart-line__info">
          <span class="cart-line__name">${product.name}</span>
          ${tier ? `<span class="cart-line__tier">${tier.name}</span>` : ''}
          <span class="cart-line__price">${formatUSD(price)} each</span>
        </div>
        <div class="cart-line__qty">
          <button class="qty-btn" data-action="dec" data-index="${i}" aria-label="Decrease quantity">\u2212</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-index="${i}" aria-label="Increase quantity">+</button>
        </div>
        <button class="cart-line__remove" data-action="remove" data-index="${i}" aria-label="Remove item">\u00d7</button>
      </div>`;
  }).join('');

  footer.innerHTML = `
    <div class="cart-total">
      <span>Subtotal</span>
      <span>${formatUSD(cartTotal())}</span>
    </div>
    <a href="checkout.html" class="btn btn--primary cart-checkout-btn">Go to checkout</a>
  `;

  body.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      const cart = getCart();
      if(btn.dataset.action === 'inc') setQty(idx, cart[idx].qty + 1);
      if(btn.dataset.action === 'dec') setQty(idx, cart[idx].qty - 1);
      if(btn.dataset.action === 'remove') removeFromCart(idx);
    });
  });
}

export function initCartDrawer(){
  const trigger = document.getElementById('cart-trigger');
  const drawer = document.getElementById('cart-drawer');
  const scrim = document.getElementById('cart-scrim');
  const closeBtn = document.getElementById('cart-close');

  function open(){ drawer?.classList.add('open'); scrim?.classList.add('open'); }
  function close(){ drawer?.classList.remove('open'); scrim?.classList.remove('open'); }

  trigger?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  scrim?.addEventListener('click', close);

  renderCartBadge();
  renderCartDrawer();
}
