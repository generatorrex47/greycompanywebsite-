import { AUTOMOTIVE_PRODUCTS } from './shop-data.js';
import { initCartDrawer } from './cart.js';
import { initBurger, initVideoFallback } from './page-common.js';

const carIcon = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 38 12 26a6 6 0 0 1 5.7-4h28.6a6 6 0 0 1 5.7 4l4 12"/><rect x="6" y="38" width="52" height="12" rx="3"/><circle cx="18" cy="50" r="4"/><circle cx="46" cy="50" r="4"/></svg>`;

function renderGrid(){
  const grid = document.getElementById('product-grid');
  grid.innerHTML = AUTOMOTIVE_PRODUCTS.map(p => `
    <a class="product-card" href="product.html?slug=${p.slug}">
      <div class="product-card__media">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" />` : carIcon}
      </div>
      <div class="product-card__body">
        <span class="product-card__name">${p.name}</span>
        <span class="product-card__blurb">${p.blurb}</span>
        <span class="product-card__price">from $${p.base.toLocaleString('en-US')}</span>
        <span class="product-card__cta">Configure &amp; buy</span>
      </div>
    </a>
  `).join('');
}

renderGrid();
initCartDrawer();
initBurger();
initVideoFallback('hero-video', 'video-hero');
