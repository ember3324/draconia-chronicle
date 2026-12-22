(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 800px)');
const menu = $('.menu'), nav = $('body > header nav');
function toggle(open) {
  nav.hidden = narrow.matches && !open;
  nav.classList.toggle('open', narrow.matches && open);
  menu.setAttribute('aria-expanded', String(open));
}
if (menu && nav) {
  menu.hidden = false;
  toggle(false);
  menu.onclick = () => toggle(nav.hidden);
  narrow.addEventListener('change', () => toggle(false));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
}
const q = $('#q');
if (q) {
  const rows = all('li[data-name]'), groups = all('.cols');
  function filter() {
    const term = q.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      row.hidden = !row.dataset.name.toLowerCase().includes(term);
      if (!row.hidden) count++;
    }
    for (const group of groups) {
      group.previousElementSibling.hidden = group.hidden = !group.querySelector('li:not([hidden])');
    }
    if ($('#results')) $('#results').textContent = count ? count + (count === 1 ? ' match' : ' matches') : 'No matches. Try a shorter name.';
  }
  q.addEventListener('input', filter);
  addEventListener('pageshow', filter);
  filter();
}

const box = $('.explore'), card = $('.pin-card');
if (box && card) {
  const pins = all('.explore button.pin');
  const picker = document.createElement('select');
  picker.setAttribute('aria-label','Explore a place');
  picker.add(new Option('Choose a place…',''));
  pins.map((p,i) => new Option(p.dataset.name,String(i)))
    .sort((a,b) => a.text.localeCompare(b.text)).forEach(o => picker.add(o));
  box.after(picker,card);
  card.id = 'place-info';
  const close = document.createElement('button');
  close.textContent = 'Close';
  card.prepend(close);
  let current, origin;
  function show(pin,source) {
    current = pin;
    origin = source;
    pins.forEach(p => {
      p.classList.toggle('on',p === pin);
      p.setAttribute('aria-expanded',String(p === pin));
    });
    picker.value = pin ? String(pins.indexOf(pin)) : '';
    card.hidden = !pin;
    if (!pin) return;
    card.querySelector('b').textContent = pin.dataset.name;
    card.querySelector('p').textContent = pin.dataset.text || 'The chronicle holds little about this place yet.';
    const a = card.querySelector('a');
    a.hidden = !pin.dataset.href;
    a.href = pin.dataset.href || '#';
    card.focus({preventScroll:true});
    card.scrollIntoView({block:'nearest'});
  }
  card.tabIndex = -1;
  card.setAttribute('role','region');
  card.setAttribute('aria-label','Place details');
  for (const pin of pins) {
    pin.setAttribute('aria-controls',card.id);
    pin.onclick = () => show(current === pin ? null : pin,pin);
  }
  picker.onchange = () => show(pins[picker.value],picker);
  close.onclick = () => {
    origin?.focus();
    show(null);
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && current) close.click();
  });
  show(null);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      observer.unobserve(entry.target);
      if (!calm.matches && !entry.target.contains(document.activeElement))
        entry.target.classList.add('in');
    }
  });
  all('.reveal').forEach(el => observer.observe(el));
}

const cv = $('#embers'), ctx = cv?.getContext('2d');
if (ctx) {
  let id, start;
  const sparks = Array.from({length:56}, () => ({
    x:Math.random(), y:Math.random(), r:.7+Math.random()*1.6
  }));
  function draw(now) {
    const t = (now-start)/1000;
    ctx.clearRect(0,0,cv.width,cv.height);
    if (calm.matches || document.hidden || t >= 4.8 || cv.getBoundingClientRect().bottom < 0) return;
    ctx.fillStyle = '#ffb354';
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1,4.8-t)*(.55+.35*Math.sin(t*3+s.x*20));
      ctx.beginPath();
      ctx.arc(s.x*cv.width+10*Math.sin(t+s.y*10),s.y*cv.height-t*s.r*16,s.r,0,Math.PI*2);
      ctx.fill();
    }
    id = requestAnimationFrame(draw);
  }
  function size() {
    cv.width = cv.clientWidth;
    cv.height = cv.clientHeight;
  }
  size();
  addEventListener('resize',size);
  start = performance.now();
  id = requestAnimationFrame(draw);
  calm.addEventListener('change',() => {
    cancelAnimationFrame(id);
    ctx.clearRect(0,0,cv.width,cv.height);
  });
}

const bar = $('.reading #progress'), steps = all('.step');
const trail = $('.trail-lit'), marker = $('.party'), stops = all('.stop');
const points = stops.map(s => [s.cx.baseVal.value,s.cy.baseVal.value]);
let k = -1, active = -1, pending = false;
const indices = steps.map(s => (k = s.dataset.stop !== undefined && s.dataset.stop !== '' ? +s.dataset.stop : s.dataset.x && s.dataset.y ? k + 1 : k));
const lengths = [0];
points.forEach(([x,y],i) => {
  if (i) lengths.push(lengths[i-1]+Math.hypot(x-points[i-1][0],y-points[i-1][1]));
});
const total = lengths[lengths.length-1];
if (trail && total) trail.style.strokeDasharray = String(total);
function update() {
  pending = false;
  if (bar) {
    const root = document.documentElement;
    bar.style.transform = 'scaleX('+Math.max(0,Math.min(1,root.scrollTop/Math.max(1,root.scrollHeight-root.clientHeight)))+')';
  }
  if (!steps.length || !trail || !marker) return;
  const line = innerHeight*(narrow.matches ? .66 : .5);
  let index = 0;
  for (let i=1;i<steps.length;i++) {
    if (steps[i].getBoundingClientRect().top > line) break;
    index = i;
  }
  if (index === active) return;
  active = index;
  steps.forEach((s,i) => s.classList.toggle('active',i === index));
  const n = indices[index];
  const point = points[n];
  marker.style.visibility = point ? 'visible' : 'hidden';
  trail.style.strokeDashoffset = String(total-(lengths[n] || 0));
  if (point) marker.style.transform = 'translate('+(point[0]-points[0][0])+'px,'+(point[1]-points[0][1])+'px)';
  stops.forEach((stop,i) => stop.classList.toggle('done',i <= n));
}
function schedule() {
  if (!pending) requestAnimationFrame(update);
  pending = true;
}
if (bar || steps.length) {
  for (const type of ['scroll','resize','pageshow','load']) addEventListener(type,schedule,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  update();
}
})();
