// Marketing-only page analytics. Keep the live GA4 property unchanged,
// but do not load Google Analytics on the booking page or any preview host.
(() => {
  const live = location.protocol === 'https:' &&
    ['workwell-health.com', 'www.workwell-health.com'].includes(location.hostname);
  if (!live || /(?:^|\/)contact(?:\.html)?\/?$/i.test(location.pathname) ||
      document.getElementById('contact-form')) return;

  // Remove query strings, fragments and a previous visit to the booking page.
  let pageReferrer = '';
  try {
    const ref = new URL(document.referrer);
    if (['https:', 'http:'].includes(ref.protocol)) {
      const contactReferrer = ref.origin === location.origin &&
        /(?:^|\/)contact(?:\.html)?\/?$/i.test(ref.pathname);
      pageReferrer = contactReferrer ? ref.origin : ref.origin + ref.pathname;
    }
  } catch (_) { /* direct visit */ }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-KLERZCF6E5', {
    page_location: location.origin + location.pathname,
    page_referrer: pageReferrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-KLERZCF6E5';
  document.head.appendChild(script);
})();
