(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const menu = $('.menu'), nav = $('#primary'), narrow = matchMedia('(max-width: 760px)');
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

const q = $('#q');
if (q) {
  const rows = all('li[data-name]'), groups = all('.names');
  const filter = () => {
    const term = q.value.trim().toLowerCase();
    rows.forEach(r => { r.hidden = !r.dataset.name.includes(term); });
    groups.forEach(g => { g.hidden = g.previousElementSibling.hidden = !g.querySelector('li:not([hidden])'); });
    const n = rows.filter(r => !r.hidden).length;
    $('#results').textContent = !term ? '' : n ? `${n} found` : 'No matches. Try a shorter name.';
  };
  q.addEventListener('input', filter); addEventListener('pageshow', filter);
}

const out = $('.map output');
all('.pin').forEach(p => p.onclick = () => {
  all('.pin').forEach(x => x.classList.toggle('on', x === p));
  const b = document.createElement('b'), a = document.createElement('a');
  b.textContent = p.dataset.name; a.textContent = 'Read more'; a.href = p.dataset.href;
  out.replaceChildren(b, p.dataset.text || 'Not much is known about this place yet.', ' ', ...(p.dataset.href ? [a] : []));
});
})();
