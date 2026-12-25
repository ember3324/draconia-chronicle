(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const menu = $('.menu'), nav = $('#primary'), narrow = matchMedia('(max-width: 1100px)');
const open = on => { nav.hidden = narrow.matches && !on; menu.hidden = !narrow.matches; menu.setAttribute('aria-expanded', String(on)); };
open(false);
menu.onclick = () => open(nav.hidden);
narrow.addEventListener('change', () => open(false));
nav.addEventListener('click', () => open(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && narrow.matches && !nav.hidden) { open(false); menu.focus(); } });

// reading: the bar on top and the gold thread beside the text follow the scroll
const prose = $('.reading .prose'), bar = $('#progress');
if (prose) {
  const thread = prose.querySelector('.thread');
  const draw = () => {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
    const r = prose.getBoundingClientRect();
    thread.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height)));
  };
  addEventListener('scroll', draw, {passive: true}); draw();
}

// what you scroll to comes forward: rows, portraits, headings; a verse arrives line by line
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  all('.verse').forEach(v => { v.innerHTML = v.innerHTML.split(/<br\s*\/?>/).map(l => `<span>${l}</span>`).join(''); });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  all('.verse span, .chapters li, .faces a, .scene, main > section > h2, .words, .who a, .sung a, .ways a').forEach(e => {
    e.style.setProperty('--n', Math.min([...e.parentNode.children].indexOf(e), e.matches('.chapters li') ? 2 : 6)); e.classList.add('come'); seen.observe(e);
  });
}
// the small painting of a chapter grows into its page
all('.chapters a, a.last').forEach(a => a.addEventListener('click', () => { a.querySelector('img:not(.glow)').style.viewTransitionName = 'scene'; }));
addEventListener('pageshow', () => all('.chapters img, .last img').forEach(i => { i.style.viewTransitionName = ''; }));

const q = $('#q');
if (q) {
  const rows = all('li[data-name]'), groups = all('.names');
  const filter = () => {
    const term = q.value.trim().toLowerCase().replace(/[‘’]/g, "'");
    rows.forEach(r => { r.hidden = !r.dataset.name.includes(term); });
    groups.forEach(g => { g.hidden = g.previousElementSibling.hidden = !g.querySelector('li:not([hidden])'); });
    const n = rows.filter(r => !r.hidden).length;
    $('#results').textContent = !term ? '' : n ? `${n} found` : 'No matches. Try a shorter name.';
  };
  document.querySelector('.index').addEventListener('click', e => { if (q.value && e.target.closest('a[href*="#"]')) { q.value = ''; filter(); } });      // a hidden row cannot be jumped to
  q.addEventListener('input', filter); addEventListener('pageshow', filter);
}

const out = $('.map output'), sheet = $('.sheet');
if (sheet) {
  // the candle: after the pointer, or resting on the chosen name
  const lamp = (x, y) => { sheet.style.setProperty('--cx', x + 'px'); sheet.style.setProperty('--cy', y + 'px'); };
  sheet.addEventListener('pointermove', e => { const b = sheet.getBoundingClientRect(); lamp(e.clientX - b.left, e.clientY - b.top); });
  all('.name').forEach(p => p.onclick = () => {
    all('.name').forEach(x => { x.classList.toggle('on', x === p); x.setAttribute('aria-pressed', x === p); }); lamp(p.offsetLeft, p.offsetTop);
    const b = document.createElement('b'), a = document.createElement('a');
    b.textContent = p.dataset.name; a.textContent = 'Read more'; a.href = p.dataset.href;
    out.replaceChildren(b, p.dataset.text || 'I never sang of this place.', ' ', ...(p.dataset.href ? [a] : []));
  });
}
})();
