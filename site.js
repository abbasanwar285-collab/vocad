// VOCAD site: fills the latest version into the download buttons, draws the release log,
// and a few small touches (sticky nav border, mobile download bar, reveal on scroll).
(() => {
  const $$ = (s) => [...document.querySelectorAll(s)];
  const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;
  const date = (d) => {
    try { return new Date(`${d}T12:00:00`).toLocaleDateString('ar-IQ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return d; }
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // iPhone/iPad visitors: say plainly that it is Android only for now.
  if (isIOS) {
    $$('[data-ver]').forEach((el) => { el.textContent = 'لهواتف أندرويد · نسخة آيفون قريباً'; });
  }

  fetch('version.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!v) return;
      $$('[data-dl]').forEach((a) => { if (a.getAttribute('href') !== '#download') a.href = v.apk; });
      if (!isIOS) $$('[data-ver]').forEach((el) => { el.textContent = `الإصدار ${v.versionName} · ${mb(v.size)}`; });
      $$('[data-ver-plain]').forEach((el) => { el.textContent = `الإصدار ${v.versionName}`; });
    })
    .catch(() => {});

  const log = document.querySelector('[data-log]');
  if (log) {
    fetch('releases.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!list.length) { log.innerHTML = '<p class="log-empty">سيظهر هنا ما يتغير في كل إصدار.</p>'; return; }
        log.innerHTML = list.map((r, i) => `
          <article class="rel">
            <div class="rel-v"><b>${esc(r.versionName)}</b><small>${esc(date(r.date))}</small>${i === 0 ? '<span class="latest">الأحدث</span>' : ''}</div>
            <ul>${(r.notes || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          </article>`).join('');
      })
      .catch(() => { log.innerHTML = ''; });
  }

  const nav = document.querySelector('.nav');
  const bar = document.querySelector('.mobile-bar');
  const hero = document.querySelector('.hero');
  const onScroll = () => {
    nav?.classList.toggle('scrolled', scrollY > 8);
    if (bar && hero) bar.classList.toggle('show', scrollY > hero.offsetHeight * 0.75);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec-head, .steps li, .feat, .feat-list li, .report-sheet, .priv-grid p, .plan, .install-steps li, .qa details, .film-in').forEach((el, i) => {
      el.classList.add('in-view');
      el.style.transitionDelay = `${(i % 4) * 70}ms`;
      io.observe(el);
    });
  }
})();
