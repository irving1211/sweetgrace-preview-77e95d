// Language toggle (Spanish first) and the cake builder that writes a WhatsApp order message.
(() => {
  const html = document.documentElement;
  const saved = localStorage.getItem('sg-lang');
  if (saved === 'en' || saved === 'es') html.lang = saved;
  document.querySelectorAll('[data-lang-toggle]').forEach(t => t.addEventListener('click', () => {
    html.lang = html.lang === 'es' ? 'en' : 'es';
    localStorage.setItem('sg-lang', html.lang);
  }));

  // phone menu: opens under the header, closes on a link, Escape or a tap outside
  const top = document.querySelector('.top'), mb = document.querySelector('[data-menu]');
  const setMenu = o => { top.classList.toggle('open', o); mb.setAttribute('aria-expanded', String(o)); };
  mb.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  document.querySelector('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); mb.focus(); } });
  document.addEventListener('click', e => { if (!top.contains(e.target)) setMenu(false); });

  // Order builder v2: one question open at a time, day tiles, live ticket, WhatsApp message in Spanish.
  const form = document.querySelector('[data-builder]');
  const order = form.closest('.order');
  const wa = form.querySelector('[data-wa]');
  const steps = [...form.querySelectorAll('.step')];
  const names = steps.map(s => s.dataset.step);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const es = () => document.documentElement.lang !== 'en';
  const MISSING = { size: ['el tamaño', 'size'], flavor: ['el sabor', 'flavor'], occasion: ['la ocasión', 'occasion'], date: ['el día', 'day'] };
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const DF = {}; // one cached formatter per language and style (a new Intl formatter per call is slow on phones)
  const df = (lang, o) => DF[lang + JSON.stringify(o)] || (DF[lang + JSON.stringify(o)] = new Intl.DateTimeFormat(lang, o));
  const LONG = { weekday: 'long', day: 'numeric', month: 'long' }, SHORT = { weekday: 'short', day: 'numeric', month: 'short' };
  const fmt = (s, lang, long) => { const [y, m, d] = s.split('-').map(Number); return df(lang, long ? LONG : SHORT).format(new Date(y, m - 1, d)); };

  const buildDays = () => {
  // day tiles: a calendar of this week and the next two, Monday first (they open every day)
  const days = form.querySelector('[data-days]');
  const t = new Date();
  ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach(w => { const h = document.createElement('span'); h.className = 'wh'; h.setAttribute('aria-hidden', 'true'); h.textContent = w; days.append(h); });
  const lead = (t.getDay() + 6) % 7;
  for (let i = 0; i < lead; i++) days.append(Object.assign(document.createElement('span'), { className: 'gap' }));
  for (let i = 0; i < (lead >= 4 ? 28 : 21) - lead; i++) {
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
    const l = document.createElement('label');
    l.className = 'day' + (d.getDay() === 0 ? ' sun' : '') + (i === 0 ? ' today' : '');
    const top = i === 0 ? 'hoy' : (d.getDate() === 1 || i === 1) ? df('es', { month: 'short' }).format(d).replace('.', '') : '';
    l.innerHTML = `<input type="radio" name="date" value="${iso(d)}" aria-label="${fmt(iso(d), 'es', true)}"><span class="mo">${top}</span><span class="dn">${d.getDate()}</span>`;
    days.append(l);
  }
  };
  const other = form.querySelector('[name="date-other"]');
  other.min = iso(new Date());

  const value = n => {
    const f = new FormData(form);
    if (n === 'date') return other.value || f.get('date') || '';
    return f.get(n) || '';
  };
  const label = n => {
    const v = value(n); if (!v) return '';
    if (n === 'size') return form.querySelector(`[name=size]:checked`).dataset.label;
    if (n === 'date') return fmt(v, es() ? 'es' : 'en', false);
    const inp = form.querySelector(`[name=${n}]:checked`);
    return inp.parentElement.querySelector(es() ? '.es' : '.en')?.textContent || inp.parentElement.textContent.trim();
  };
  const open = (n, focus, still) => {
    steps.forEach(s => s.classList.toggle('open', s.dataset.step === n));
    const s = steps.find(x => x.dataset.step === n);
    if (!s || still) return;
    const r = s.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 90) s.scrollIntoView({ block: r.height > innerHeight - 170 ? 'start' : 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    if (focus) (s.querySelector('input:checked') || s.querySelector('input')).focus({ preventScroll: true });
  };
  const render = () => {
    let done = 0;
    for (const n of names) {
      const v = label(n);
      steps.find(s => s.dataset.step === n).classList.toggle('done', !!v);
      form.querySelectorAll(`[data-out=${n}]`).forEach(o => { o.textContent = v || (o.tagName === 'B' ? '—' : ''); });
      if (v) done++;
    }
    steps.forEach(s => { if (!s.classList.contains('done')) s.querySelector('.step-sum output').textContent = s.querySelector('.step-h ' + (es() ? '.es' : '.en')).textContent; });
    const size = form.querySelector('[name=size]:checked');
    form.querySelector('[data-total]').textContent = size ? `${es() ? 'desde' : 'from'} $${size.dataset.price}` : '';
    form.querySelector('[data-progress]').textContent = `${done}/4`;
    const miss = names.find(n => !value(n));
    order.classList.toggle('ready', !miss);
    order.classList.toggle('started', done > 0);
    form.querySelector('[data-missing]').textContent = miss ? (es() ? `Falta ${MISSING[miss][0]}` : `Pick the ${MISSING[miss][1]}`) : '';
    const dv = value('date');
    const msg = `Hola Sweet Grace, quiero un bizcocho.\nTamaño: ${value('size')}\nSabor: ${value('flavor')}\nOcasión: ${value('occasion')}\nFecha: ${dv ? `${fmt(dv, 'es', true)} (${dv})` : ''}\nLes mando mi foto de inspiración aquí.`;
    wa.href = `https://wa.me/19782589418?text=${encodeURIComponent(msg)}`;
    return miss;
  };

  // pointer taps move on to the next open question; arrow keys only change the answer
  let pointer = false;
  form.addEventListener('pointerdown', () => { pointer = true; });
  form.addEventListener('keydown', () => { pointer = false; });
  form.addEventListener('change', e => {
    if (e.target.name === 'date') other.value = '';
    if (e.target.name === 'date-other' && other.value) form.querySelectorAll('[name=date]').forEach(i => { i.checked = false; });
    const miss = render();
    if (pointer && e.target.name !== 'date-other') {
      const from = e.target.closest('.step').dataset.step;
      const next = names.slice(names.indexOf(from) + 1).concat(names).find(n => !value(n));
      setTimeout(() => open(next || null), reduce ? 0 : 160);
    }
  });
  form.querySelectorAll('[data-open]').forEach(b => { b.hidden = false; b.addEventListener('click', () => open(b.dataset.open, true)); });
  wa.addEventListener('click', e => { const miss = render(); if (miss) { e.preventDefault(); open(miss, true); } });
  document.querySelectorAll('[data-lang-toggle]').forEach(t => t.addEventListener('click', () => setTimeout(render)));
  form.addEventListener('submit', e => e.preventDefault());
  open('size', false, true);
  render();
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(buildDays, { timeout: 1200 });
  // hide the sticky order button while the builder it points to is on screen
  const sticky = document.querySelector('.sticky');
  // (also while the hero's own button is on screen)
  const seen = new Set();
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sticky.hidden = seen.size > 0; }, { threshold: 0.1 });
  io.observe(form); io.observe(document.querySelector('[data-hero-cta]'));
})();
