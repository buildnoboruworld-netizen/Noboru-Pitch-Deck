(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // WhatsApp links with a ready-to-send message
  const waText = encodeURIComponent("Hi Noboru team! I went through your introduction and I'd like to book a consultation call.");
  $$('[data-wa]').forEach(a => { a.href = 'https://wa.me/919348222191?text=' + waText; });

  // year
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // scroll progress, nav shadow, mobile bar
  const bar = $('.progress'), nav = $('.nav'), mbar = $('.mbar'), hero = $('.hero');
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
    nav.classList.toggle('scrolled', h.scrollTop > 8);
    if (mbar) mbar.classList.toggle('show', h.scrollTop > hero.offsetHeight * 0.6);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // counters
  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0);
    if (el.dataset.fmt === 'en') return Math.round(v).toLocaleString('en-US');
    return v.toFixed(dec);
  };
  const runCount = el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = parseFloat(el.dataset.to);
    if (reduce) { el.textContent = fmt(to, el); return; }
    const dur = 1500, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e, el);
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to, el);
    };
    el.textContent = fmt(0, el);
    requestAnimationFrame(step);
  };

  // reveal + counters on view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('.count', en.target).forEach(runCount);
        if (en.target.classList.contains('count')) runCount(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, .stagger, .venn').forEach(el => io.observe(el));
    // counters not inside a reveal/stagger block
    $$('.count').forEach(c => { if (!c.closest('.reveal, .stagger')) io.observe(c); });
  } else {
    $$('.reveal, .stagger').forEach(el => el.classList.add('in'));
  }

  // tabs
  const tabs = $$('[role="tab"]');
  const select = t => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      p.hidden = !on; p.classList.toggle('active', on);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(n); n.focus();
    });
  });

  // dialogs
  const book = $('#book'), lb = $('#lb');
  const open = d => { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); };
  const close = d => { if (d.close) d.close(); else d.removeAttribute('open'); };
  $$('[data-book]').forEach(b => b.addEventListener('click', () => open(book)));
  $$('[data-close]').forEach(b => b.addEventListener('click', () => close(b.closest('dialog'))));
  [book, lb].forEach(d => d.addEventListener('click', e => { if (e.target === d) close(d); }));

  // lightbox (skip on small screens where the image already fills the width)
  $$('.zoomable').forEach(img => img.addEventListener('click', () => {
    const big = $('img', lb); big.src = img.currentSrc || img.src; big.alt = img.alt;
    open(lb);
  }));
})();
