export function renderPricing(containerId, tiers){
  const grid = document.getElementById(containerId);
  grid.innerHTML = tiers.map(t => `
    <div class="pricing-card${t.featured ? ' pricing-card--featured' : ''}">
      <p class="pricing-card__tier">${t.name}</p>
      <p class="pricing-card__price">${t.price}${t.suffix ? `<span> ${t.suffix}</span>` : ''}</p>
      <p class="pricing-card__desc">${t.desc}</p>
      <ul class="pricing-card__features">
        ${t.features.map(f => `<li>${f}</li>`).join('')}
      </ul>
      <a href="ai-automation.html#consult" class="btn ${t.featured ? 'btn--primary' : 'btn--ghost'}" style="width:100%;">${t.cta || 'Request a briefing'}</a>
    </div>
  `).join('');

  attachTilt(grid);
}

function attachTilt(grid){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReduced) return;

  grid.querySelectorAll('.pricing-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = px * 10;
      const rotX = -py * 10;
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });
}
