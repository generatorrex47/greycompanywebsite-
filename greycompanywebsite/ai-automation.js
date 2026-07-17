import { renderPricing } from './pricing.js';
import { initBurger } from './page-common.js';

const TIERS = [
  {
    name: 'Workflow',
    price: '$3,500',
    suffix: 'starting',
    desc: 'One process, automated end to end.',
    features: ['Single workflow', 'Existing tools wired together', 'Basic monitoring', '30 days of support'],
    cta: 'Automate one workflow',
  },
  {
    name: 'Operations',
    price: '$14,000',
    suffix: 'starting',
    desc: 'Multiple systems and teams brought onto one automated backbone.',
    features: ['Multi-system integration', 'Custom AI tooling', 'Error handling &amp; alerts', 'Team onboarding'],
    featured: true,
    cta: 'Automate operations',
  },
  {
    name: 'Managed',
    price: 'Custom',
    desc: 'We keep building and tuning the automation as your operation changes.',
    features: ['Dedicated engineering time', 'Ongoing model &amp; pipeline tuning', 'Priority support', 'Quarterly reviews'],
    cta: 'Talk to us',
  },
];

renderPricing('pricing-grid', TIERS);
initBurger();

let selectedOption = null;
document.querySelectorAll('.consult-option').forEach(el => {
  el.addEventListener('click', () => {
    document.querySelectorAll('.consult-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedOption = el.dataset.option;
  });
});

const form = document.getElementById('consult-form');
const note = document.getElementById('consult-note');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  note.textContent = selectedOption
    ? 'Request received — we\u2019ll follow up to schedule your consult.'
    : 'Request received — pick a format above next time and we\u2019ll route it faster.';
  form.reset();
});
