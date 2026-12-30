// Booking navigation and form handling (no customer details sent to analytics).
(() => {
  'use strict';
  const live = location.protocol === 'https:' &&
    ['workwell-health.com', 'www.workwell-health.com'].includes(location.hostname);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const key = 'ww-booking-selection';
  const services = [
    'DOT Physical',
    "Coast Guard / Captain's Physical",
    'Non-DOT Physical',
    'Drug Screen',
    'PPD / TB Test',
    'Fleet or Group Visit',
    'Breath Alcohol Testing'
  ];
  // Test-only, in-memory diagnostic hook. No GA calls, persistence, identifiers,
  // form values, URL parameters, or event transmission on any deployment.
  const diagnostic = (name) => {
    if (live || !local) return;
    if (typeof window.__workwellDiagnostic === 'function') {
      try { window.__workwellDiagnostic(name); } catch (_) { /* optional diagnostics */ }
    }
  };
  function writeSelection(service) {
    try {
      if (services.includes(service)) sessionStorage.setItem(key, service);
      else sessionStorage.removeItem(key);
    } catch (_) { /* standard form navigation still works */ }
  }
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!target || event.defaultPrevented || event.button !== 0) return;
    const href = target.getAttribute('href');
    if (/^tel:/i.test(href)) { diagnostic('call_click'); return; }
    if (/^sms:/i.test(href)) { diagnostic('text_click'); return; }
    const url = new URL(href, location.href);
    if (url.origin === location.origin && /(?:^|\/)contact(?:\.html)?\/?$/i.test(url.pathname)) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || target.target === '_blank') return;
      if (url.pathname !== location.pathname) writeSelection(target.dataset.bookingService || '');
      diagnostic('booking_navigation');
      return;
    }
    if (href === '#book') diagnostic('booking_navigation');
  });

  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;
  diagnostic('booking_view');
  const serviceSelect = document.getElementById('f-svc');
  try {
    const service = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (services.includes(service)) serviceSelect.value = service;
  } catch (_) { /* visitor can select manually */ }

  const formNote = document.getElementById('form-note');
  const btn = contactForm.querySelector('button[type="submit"]');
  const originalLabel = btn.textContent.trim();
  let state = 'ready';
  btn.disabled = false;
  function failure() {
    state = 'ready';
    btn.disabled = false;
    btn.textContent = originalLabel;
    formNote.innerHTML = 'That didn’t go through. Please try again or call or text us at <a href="tel:+19414579825">(941) 457-9825</a>, or email <a href="mailto:krista@workwell-health.com">krista@workwell-health.com</a>.';
  }
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state !== 'ready' || !contactForm.checkValidity()) return;
    const stub = !live && local && typeof window.__workwellTestTransport === 'function';
    if (!live && !stub) {
      formNote.textContent = 'Preview only — this form does not send a booking request.';
      return;
    }
    state = 'sending';
    btn.disabled = true;
    btn.textContent = 'Sending…';
    formNote.textContent = 'Sending your request…';
    try {
      // Test transport receives no form data; only production submits to Web3Forms.
      const res = stub ? await window.__workwellTestTransport() :
        await fetch(contactForm.action, { method: 'POST', body: new FormData(contactForm), headers: { Accept: 'application/json' } });
      const result = await res.json();
      if (!res.ok || result.success !== true) throw new Error('Request not accepted');
      state = 'sent';
      contactForm.reset();
      btn.textContent = 'Request sent ✓';
      formNote.textContent = 'Your request was sent. WorkWell Health will contact you to confirm your appointment. You can also call or text us.';
      diagnostic('generate_lead');
    } catch (_) {
      failure();
    }
  });
})();
