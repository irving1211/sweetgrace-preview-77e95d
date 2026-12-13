// GA4 with a hostname guard: previews, tests and localhost never send data.
// GA_ID and LIVE_HOST are placeholders until Sweet Grace owns the property and the domain.
(() => {
  const GA_ID = 'G-XXXXXXXXXX', LIVE_HOST = 'sweetgraceheavenlycakes.com';
  if (location.hostname !== LIVE_HOST && location.hostname !== 'www.' + LIVE_HOST) return;
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', GA_ID);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="tel:"], a[href*="wa.me"], a[href*="order.online"]'); if (a) gtag('event', a.href.startsWith('tel:') ? 'call_click' : a.href.includes('wa.me') ? 'whatsapp_click' : 'order_click'); });
})();
