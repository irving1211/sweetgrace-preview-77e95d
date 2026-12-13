// Language toggle (Spanish first) and the cake builder that writes a WhatsApp order message.
(() => {
  const html = document.documentElement;
  const saved = localStorage.getItem('sg-lang');
  if (saved === 'en' || saved === 'es') html.lang = saved;
  const toggle = document.querySelector('[data-lang-toggle]');
  toggle.addEventListener('click', () => {
    html.lang = html.lang === 'es' ? 'en' : 'es';
    localStorage.setItem('sg-lang', html.lang);
  });

  const form = document.querySelector('[data-builder]');
  const wa = document.querySelector('[data-wa]');
  const build = () => {
    const f = new FormData(form);
    const date = f.get('date') ? `\nFecha: ${f.get('date')}` : '';
    const msg = `Hola Sweet Grace, quiero un bizcocho.\nTamaño: ${f.get('size')}\nSabor: ${f.get('flavor')}\nOcasión: ${f.get('occasion')}${date}\nLes mando mi foto de inspiración aquí.`;
    wa.href = `https://wa.me/19782589418?text=${encodeURIComponent(msg)}`;
  };
  // hide the sticky order button while the builder it points to is on screen
  const sticky = document.querySelector('.sticky');
  new IntersectionObserver(([e]) => { sticky.hidden = e.isIntersecting; }, { threshold: 0.1 }).observe(form);
  form.addEventListener('change', build);
  form.addEventListener('submit', e => e.preventDefault());
  build();
})();
