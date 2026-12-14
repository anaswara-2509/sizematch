/* =====================================================
   SizeMatch - script.js
   Read the steps in order: 1 to 7
   ===================================================== */

/* STEP 1: Brand data
   shift = how many sizes UP (+) or DOWN (-) the brand runs
   compared with the universal size. For shoes, shift is in EU sizes.
   These are approximate sample values, not official brand charts.
   To add a brand, copy one line and change the values. */
const CLOTH_BRANDS = [
  { n: 'Max',   s: 0, t: 'letter', c: '#2a9d8f' },
  { n: 'Zudio', s: 1, t: 'letter', c: '#e76f51' },
  { n: 'Zara',  s: 1, t: 'letter', c: '#264653' },
  { n: 'Gucci', s: 1, t: 'it',     c: '#2d6a4f' },
  { n: 'Prada', s: 0, t: 'it',     c: '#6d597a' }
];
const SHOE_BRANDS = [
  { n: 'Max',   s: 0,   c: '#2a9d8f' },
  { n: 'Zudio', s: 0.5, c: '#e76f51' },
  { n: 'Zara',  s: 0,   c: '#264653' },
  { n: 'Gucci', s: 1,   c: '#2d6a4f' },
  { n: 'Prada', s: 0.5, c: '#6d597a' }
];

/* STEP 2: Size lists. Index 0 is the smallest.
   Universal sizes XS to XXL sit at positions 1 to 6,
   so brands that run small or large can move one step either way. */
const LETTER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const IT_W   = ['36', '38', '40', '42', '44', '46', '48', '50'];
const IT_M   = ['42', '44', '46', '48', '50', '52', '54', '56'];
const KID    = ['1-2Y', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y', '14-15Y'];

/* The smallest measurement (cm) for each universal size.
   Men and women: chest/bust. Kids: height. */
const LOW = {
  men:   [82, 88, 96, 104, 112, 120],
  women: [78, 84, 90, 96, 102, 108],
  kids:  [92, 104, 116, 128, 140, 152]
};
/* Allowed ranges so wrong inputs are caught */
const LIMITS = { men: [70, 140], women: [65, 130], kids: [70, 175] };
const FOOT   = { men: [20, 33],  women: [19, 31],  kids: [10, 25] };

/* STEP 3: Remember what the user selected */
let kind = 'clothing';   // clothing or shoes
let who = 'men';         // men, women or kids
const $ = (id) => document.getElementById(id);

function setPressed(group, value) {
  group.querySelectorAll('button').forEach((b) =>
    b.setAttribute('aria-pressed', b.dataset.v === value)
  );
}

/* Change the label and hint text when the selection changes */
function refreshLabels() {
  if (kind === 'clothing') {
    $('lab').textContent = who === 'kids' ? "Child's height" :
                           who === 'men' ? 'Chest measurement' : 'Bust measurement';
    $('hint').textContent = who === 'kids'
      ? 'Stand against a wall and measure from the floor to the top of the head.'
      : 'Wrap a tape around the fullest part, level and snug, not tight.';
    $('val').placeholder = who === 'kids' ? 'e.g. 120' : who === 'men' ? 'e.g. 100' : 'e.g. 92';
  } else {
    $('lab').textContent = 'Foot length';
    $('hint').textContent = 'Stand on paper, mark your heel and longest toe, then measure the gap.';
    $('val').placeholder = who === 'kids' ? 'e.g. 17' : 'e.g. 26';
  }
  $('out').innerHTML = '';
}

/* STEP 4: Button clicks */
$('kind').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  kind = b.dataset.v;
  setPressed($('kind'), kind);
  refreshLabels();
});
$('who').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  who = b.dataset.v;
  setPressed($('who'), who);
  refreshLabels();
});
$('go').addEventListener('click', calculate);
$('val').addEventListener('keydown', (e) => { if (e.key === 'Enter') calculate(); });

/* Small helpers */
const clamp = (i, a, b) => Math.max(a, Math.min(b, i));
const half = (x) => Math.round(x * 2) / 2;      // round to nearest 0.5

/* STEP 5: Read the number, convert inches to cm, then choose clothes or shoes */
function calculate() {
  let v = parseFloat($('val').value);
  if (!v || v <= 0) {
    $('out').innerHTML = '<p class="err">Enter a number to see your size.</p>';
    return;
  }
  if ($('unit').value === 'in') v *= 2.54;
  kind === 'clothing' ? clothes(v) : shoes(v);
}

/* STEP 6a: Clothes
   1) find the universal size, 2) shift it for each brand */
function clothes(cm) {
  const [lo, hi] = LIMITS[who];
  if (cm < lo || cm > hi) {
    $('out').innerHTML = `<p class="err">That looks outside the usual range (${lo} to ${hi} cm). Please check the number and unit.</p>`;
    return;
  }
  let u = 0;
  LOW[who].forEach((limit, i) => { if (cm >= limit) u = i; });

  const universal = who === 'kids' ? KID[u + 1] : LETTER[u + 1];
  const scale = (who === 'kids' ? KID : LETTER).slice(1, 7);

  const cards = CLOTH_BRANDS.map((b) => {
    const i = clamp(u + 1 + b.s, 0, 7);
    if (who === 'kids') return { n: b.n, c: b.c, main: KID[i], sub: 'Age / height band' };
    if (b.t === 'it') {
      const it = (who === 'men' ? IT_M : IT_W)[i];
      return { n: b.n, c: b.c, main: it, sub: 'Italian size (' + LETTER[i] + ')' };
    }
    return { n: b.n, c: b.c, main: LETTER[i], sub: 'Letter size' };
  });

  show(universal, 'Your universal size', scale, u, cards);
}

/* STEP 6b: Shoes
   1) turn foot length into an EU size, 2) shift per brand, 3) convert to UK and US */
function shoes(cm) {
  const [lo, hi] = FOOT[who];
  if (cm < lo || cm > hi) {
    $('out').innerHTML = `<p class="err">That looks outside the usual foot length (${lo} to ${hi} cm). Please check the number and unit.</p>`;
    return;
  }
  const baseEU = half((cm + 1.5) * 1.5);

  const cards = SHOE_BRANDS.map((b) => {
    const eu = baseEU + b.s;
    let uk, us;
    if (who === 'kids') {
      uk = eu * 2 / 3 - 8;
      if (uk > 13) uk -= 13;          // kids UK sizes restart after 13
      uk = half(uk);
      us = half(uk + 0.5);
    } else {
      uk = half(who === 'men' ? eu * 2 / 3 - 20 : eu * 2 / 3 - 20.33);
      us = who === 'men' ? uk + 1 : uk + 2.5;
    }
    return { n: b.n, c: b.c, main: 'EU ' + eu, sub: 'UK ' + uk + ' | US ' + us };
  });

  show(cm.toFixed(1) + ' cm', 'Your foot length', null, 0, cards);
}

/* STEP 7: Draw the result on the page */
function show(big, caption, scale, activeIndex, cards) {
  const scaleHtml = scale
    ? '<div class="scale" aria-hidden="true">' +
      scale.map((s, i) => `<span class="${i === activeIndex ? 'on' : ''}">${s}</span>`).join('') +
      '</div>'
    : '';

  const cardsHtml = cards.map((c, i) =>
    `<div class="card" style="--d:${(i * 0.06).toFixed(2)}s">
       <div class="mono" style="background:${c.c}">${c.n[0]}</div>
       <div>
         <h3>${c.n}</h3>
         <p class="size">${c.main}</p>
         <p class="sub">${c.sub}</p>
       </div>
     </div>`
  ).join('');

  $('out').innerHTML =
    `<div class="result-top">
       <div class="big">${big}</div>
       <p><strong>${caption}</strong>Pick these sizes at each brand:</p>
     </div>` +
    scaleHtml +
    `<div class="grid">${cardsHtml}</div>
     <p class="note">Approximate guide. Check the brand's own size chart before buying.</p>`;
}

refreshLabels();
