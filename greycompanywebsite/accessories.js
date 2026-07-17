import { ACCESSORY_PRODUCTS } from './shop-data.js';
import { initCartDrawer } from './cart.js';
import { initBurger, initVideoFallback } from './page-common.js';

const boxIcon = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 20 32 8l24 12-24 12L8 20Z"/><path d="M8 20v24l24 12M56 20v24L32 56"/><path d="M32 32v24"/></svg>`;

function renderGrid(){
  const product = ACCESSORY_PRODUCTS[0]; // SPLATT phone case
  const grid = document.getElementById('product-grid');
  
  if (!product || !product.colors) {
    grid.innerHTML = '<p style="color:var(--grey-400)">Coming soon</p>';
    return;
  }

  // Start with first color
  let currentColorIndex = 0;

  const render = () => {
    const color = product.colors[currentColorIndex];
    grid.innerHTML = `
      <div class="color-carousel">
        <div class="carousel-media">
          <img src="${color.image}" alt="${color.name}" class="color-image" />
        </div>
        <div class="carousel-body">
          <div class="carousel-info">
            <span class="color-name">${product.name}</span>
            <span class="color-variant">${color.name}</span>
            <span class="product-card__blurb">${product.blurb}</span>
            <span class="product-card__price">$${product.base.toLocaleString('en-US')}</span>
          </div>
          <div class="carousel-controls">
            <button class="carousel-btn carousel-prev" aria-label="Previous color">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div class="carousel-dots">
              ${product.colors.map((_, i) => `
                <div class="dot${i === currentColorIndex ? ' active' : ''}" data-index="${i}"></div>
              `).join('')}
            </div>
            <button class="carousel-btn carousel-next" aria-label="Next color">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 19l7-7-7-7"/>
              </svg>
            </button>
          </div>
          <a class="btn btn--primary" href="product.html?slug=${product.slug}" style="width:100%;text-align:center;display:block;margin-top:1rem;">View &amp; buy</a>
        </div>
      </div>
    `;

    // Attach event listeners
    document.querySelector('.carousel-prev').addEventListener('click', () => {
      currentColorIndex = (currentColorIndex - 1 + product.colors.length) % product.colors.length;
      render();
    });

    document.querySelector('.carousel-next').addEventListener('click', () => {
      currentColorIndex = (currentColorIndex + 1) % product.colors.length;
      render();
    });

    document.querySelectorAll('.dot').forEach(dot => {
      dot.addEventListener('click', () => {
        currentColorIndex = parseInt(dot.dataset.index);
        render();
      });
    });
  };

  render();
}

renderGrid();
initCartDrawer();
initBurger();
initVideoFallback('hero-video', 'video-hero');
