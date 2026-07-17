export const TIERS = [
  { id: 'poly', name: 'Polyurethane', multiplier: 1.0 },
  { id: 'abs', name: 'ABS Composite', multiplier: 1.35 },
  { id: 'fiberglass', name: 'Fiberglass', multiplier: 1.7 },
  { id: 'carbon', name: 'Carbon Fiber', multiplier: 2.4 },
  { id: 'orca', name: 'Orca Edition (PEEK + Carbon)', multiplier: 3.6 },
];

export const AUTOMOTIVE_PRODUCTS = [
  { id: 'bmw-m4', slug: 'bmw-m4-widebody', name: 'BMW M4 widebody kit', platform: 'BMW M4', base: 2200, blurb: 'Full widebody conversion with TR-3B-inspired fender geometry and 6-inch flares.', image: 'm4.png' },
  { id: 'merc-c63', slug: 'mercedes-c63-widebody', name: 'Mercedes C63 widebody kit', platform: 'Mercedes-AMG C63', base: 2350, blurb: 'Aggressive front splitter, side skirts, and rear diffuser sculpted for the C63 chassis.', image: 'c63.png' },
  { id: 'audi-rs5', slug: 'audi-rs5-widebody', name: 'Audi RS5 widebody kit', platform: 'Audi RS5', base: 2300, blurb: 'Sharp-edged widebody set built around the RS5’s existing lines.', image: 's5.png' },

  { id: 'mustang-gt', slug: 'mustang-gt-widebody', name: 'Mustang GT widebody kit', platform: 'Ford Mustang GT', base: 1950, blurb: 'Muscle-forward widebody with functional vents and a deep front lip.', image: 'mustang.png' },
  { id: 'charger-scatpack', slug: 'charger-widebody', name: 'Charger widebody kit', platform: 'Dodge Charger Scat Pack', base: 2000, blurb: 'Wide stance kit built to carry the Charger's long body without looking bolted-on.', image: 'charger.png' },
  { id: 'challenger', slug: 'challenger-widebody', name: 'Challenger widebody kit', platform: 'Dodge Challenger', base: 2050, blurb: 'Aggressive widebody kit that amplifies the Challenger's iconic muscle car stance.', image: 'challenger.png' },
  { id: 'brz', slug: 'brz-widebody', name: 'Subaru BRZ widebody kit', platform: 'Subaru BRZ', base: 1600, blurb: 'Compact widebody kit tuned for corner-heavy tracks.', image: 'brz.png' },
];

export const ACCESSORY_PRODUCTS = [
  {
    id: 'splatt-phone-case',
    slug: 'splatt-phone-case',
    name: 'SPLATT phone case',
    base: 38,
    blurb: 'Premium protective phone case. Click through multiple color ways.',
    colors: [
      { name: 'Jet Black', image: 'blackcase.png' },
      { name: 'Sky Blue', image: 'skybluecase.jpg' },
      { name: 'Orange', image: 'orangecase.jpg' },
      { name: 'Forest Green', image: 'greencase.png' },
    ],
  },
];

export function findProduct(slug){
  return [...AUTOMOTIVE_PRODUCTS, ...ACCESSORY_PRODUCTS].find(p => p.slug === slug);
}

export function isAutomotive(product){
  return AUTOMOTIVE_PRODUCTS.some(p => p.id === product.id);
}
