import { findProduct, isAutomotive, TIERS } from './shop-data.js';
import { addToCart, initCartDrawer } from './cart.js';
import { initBurger } from './page-common.js';

const carIcon = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 38 12 26a6 6 0 0 1 5.7-4h28.6a6 6 0 0 1 5.7 4l4 12"/><rect x="6" y="38" width="52" height="12" rx="3"/><circle cx="18" cy="50" r="4"/><circle cx="46" cy="50" r="4"/></svg>`;
const boxIcon = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 20 32 8l24 12-24 12L8 20Z"/><path d="M8 20v24l24 12M56 20v24L32 56"/><path d="M32 32v24"/></svg>`;

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');
const product = slug ? findProduct(slug) : null;
const root = document.getElementById('product-root');

let selectedTier = TIERS[TIERS.length - 1].id;
let qty = 1;
let selectedColor = 0;

function priceFor(){
  if(!product) return 0;
  if(isAutomotive(product)){
    const tier = TIERS.find(t => t.id === selectedTier);
    return Math.round(product.base * tier.multiplier);
  }
  return product.base;
}

function render(){
  if(!product){
    root.innerHTML = '<p style="color:var(--grey-400)">We couldn\u2019t find that product. <a href="automotive.html" style="color:var(--sky-soft)">Back to shop</a></p>';
    return;
  }

  const automotive = isAutomotive(product);
  const hasColors = product.colors && product.colors.length > 0;
  const currentColor = hasColors ? product.colors[selectedColor] : null;

  root.innerHTML = `
    <div class="product-detail__media">
      ${hasColors ? `<img src="${currentColor.image}" alt="${currentColor.name}" />` : (automotive && product.image ? `<img src="${product.image}" alt="${product.name}" />` : (automotive ? carIcon : boxIcon))}
    </div>
    <div>
      <p class="product-detail__eyebrow">${automotive ? product.platform : 'accessories'}</p>
      <h1>${product.name}</h1>
      ${hasColors ? `<p class="product-detail__blurb" style="color:var(--sky-soft);font-family:var(--font-mono);font-size:0.9rem;">${currentColor.name}</p>` : ''}
      <p class="product-detail__blurb">${product.blurb}</p>
      <p class="product-detail__price" id="price-display">$${priceFor().toLocaleString('en-US')}</p>
      ${hasColors ? `
        <div class="color-selector">
          <label>Color options</label>
          <div class="color-grid" id="color-grid">
            ${product.colors.map((color, i) => `
              <div class="color-option${i === selectedColor ? ' selected' : ''}" data-color="${i}" style="background:linear-gradient(45deg, #333, #555);border:2px solid ${i === selectedColor ? 'var(--sky-soft)' : 'var(--grey-600)'};border-radius:4px;padding:12px;text-align:center;cursor:pointer;transition:all 0.2s;flex:1;">
                <span style="font-size:0.85rem;color:var(--ice-dim);">${color.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      ${automotive ? `
        <div class="tier-select">
          <label>Material tier</label>
          <div class="tier-options" id="tier-options">
            ${TIERS.map(t => `
              <div class="tier-option${t.id === selectedTier ? ' selected' : ''}" data-tier="${t.id}">
                <span>${t.name}</span>
                <span>$${Math.round(product.base * t.multiplier).toLocaleString('en-US')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
      <div class="qty-row">
        <button class="qty-btn" id="qty-dec" aria-label="Decrease quantity">\u2212</button>
        <span id="qty-display">1</span>
        <button class="qty-btn" id="qty-inc" aria-label="Increase quantity">+</button>
      </div>
      <button class="btn btn--primary add-to-cart-btn" id="add-to-cart">Add to cart</button>
      <ul class="product-detail__specs">
        <li><span>Fabrication</span><span>In-house</span></li>
        <li><span>Lead time</span><span>2\u20134 weeks</span></li>
        <li><span>Fit</span><span>${hasColors ? 'Universal' : 'Direct bolt-on'}</span></li>
      </ul>
    </div>
  `;

  if(hasColors){
    document.querySelectorAll('.color-option').forEach(el => {
      el.addEventListener('click', () => {
        selectedColor = parseInt(el.dataset.color);
        document.querySelectorAll('.color-option').forEach(o => o.style.borderColor = 'var(--grey-600)');
        el.style.borderColor = 'var(--sky-soft)';
        render();
      });
    });
  }

  if(automotive){
    document.querySelectorAll('.tier-option').forEach(el => {
      el.addEventListener('click', () => {
        selectedTier = el.dataset.tier;
        document.querySelectorAll('.tier-option').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
        document.getElementById('price-display').textContent = '$' + priceFor().toLocaleString('en-US');
      });
    });
  }

  document.getElementById('qty-dec').addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    document.getElementById('qty-display').textContent = qty;
  });
  document.getElementById('qty-inc').addEventListener('click', () => {
    qty += 1;
    document.getElementById('qty-display').textContent = qty;
  });
  document.getElementById('add-to-cart').addEventListener('click', () => {
    addToCart(product.slug, automotive ? selectedTier : null, qty);
    document.getElementById('cart-trigger').click();
  });
}

render();
initCartDrawer();
initBurger();
