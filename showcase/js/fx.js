/* Interaction layer: scroll progress, spotlight, search shortcut, modal pager,
   archive filter, home live-strip, subtle audio ticks. Progressive: no HTML edits needed. */
(function () {
  const SG = window.SG = window.SG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- scroll progress + back to top ---------------- */
  function mountScrollUi() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    const top = document.createElement('button');
    top.className = 'to-top';
    top.type = 'button';
    top.setAttribute('aria-label', '回到顶部');
    top.innerHTML = '↑';
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
    document.body.appendChild(top);

    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.style.transform = `scaleX(${p})`;
      top.classList.toggle('show', scrollY > 520);
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------------- pointer spotlight ---------------- */
  function mountSpotlight() {
    if (reduce) return;
    const SEL = '.card,.tab-card,.pager a,.how-col,.home-hero';
    let current = null;
    document.addEventListener('pointermove', e => {
      const t = e.target.closest ? e.target.closest(SEL) : null;
      if (t !== current && current) current.style.removeProperty('--mx');
      current = t;
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      t.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      if (current) { current.style.removeProperty('--mx'); current.style.removeProperty('--my'); }
      current = null;
    });
  }

  /* ---------------- audio ticks (opt-in after first gesture) ---------------- */
  let audioOk = false;
  function tick(kind) {
    if (!audioOk || !SG.audio) return;
    try {
      if (kind === 'fav') SG.audio.tone(880, { type: 'sine', dur: .06, gain: .025, slide: 1320 });
      else if (kind === 'chip') SG.audio.tone(620, { type: 'triangle', dur: .035, gain: .018 });
    } catch (e) {}
  }
  function mountAudio() {
    if (reduce) return;
    const kick = () => {
      audioOk = true;
      try { SG.audio && SG.audio.unlock && SG.audio.unlock(); } catch (e) {}
      window.removeEventListener('pointerdown', kick);
      window.removeEventListener('keydown', kick);
    };
    window.addEventListener('pointerdown', kick, { once: true });
    window.addEventListener('keydown', kick, { once: true });
  }

  /* ---------------- "/" focuses search, Esc clears ---------------- */
  function mountSearchKeys() {
    const input = $('[data-search]');
    if (!input) return;
    const kbd = document.createElement('kbd');
    kbd.className = 'search-kbd';
    kbd.textContent = '/';
    kbd.setAttribute('aria-hidden', 'true');
    const wrap = input.closest('.search-wrap');
    if (wrap) wrap.appendChild(kbd);

    window.addEventListener('keydown', e => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      if ($('dialog[open]')) return;
      e.preventDefault();
      input.focus();
      input.select();
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (input.value) {
          e.preventDefault();
          input.value = '';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        } else input.blur();
      }
    });
  }

  /* ---------------- arrow keys cycle modal items ---------------- */
  function mountModalNav() {
    const modal = $('#modal');
    if (!modal) return;
    const actions = $('.modal-actions', modal);
    if (!actions) return;
    const nav = document.createElement('div');
    nav.className = 'modal-nav';
    nav.innerHTML = `
      <button class="icon" id="modal-prev" type="button" aria-label="上一个">←</button>
      <span class="modal-pos" id="modal-pos" aria-live="polite"></span>
      <button class="icon" id="modal-next" type="button" aria-label="下一个">→</button>`;
    actions.insertBefore(nav, actions.firstChild);

    $('#modal-prev').addEventListener('click', () => SG.catalogApi && SG.catalogApi.step(-1));
    $('#modal-next').addEventListener('click', () => SG.catalogApi && SG.catalogApi.step(1));

    document.addEventListener('sg:item', e => {
      const { index, total, playable } = e.detail || {};
      modal.classList.toggle('has-nav', total > 1);
      const pos = $('#modal-pos');
      if (pos) pos.textContent = `${index} / ${total}`;
      modal.dataset.playable = playable ? '1' : '0';
    });

    window.addEventListener('keydown', e => {
      if (!modal.open || !SG.catalogApi) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // 2048 uses arrow keys for tiles; don't hijack while a playable game is mounted.
      if (modal.dataset.playable === '1') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); SG.catalogApi.step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); SG.catalogApi.step(1); }
    });
  }

  /* ---------------- fav pop feedback ---------------- */
  function mountFavFeedback() {
    document.addEventListener('click', e => {
      const btn = e.target.closest && e.target.closest('.fav');
      if (!btn) return;
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
      tick('fav');
    });
    document.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('.chip')) tick('chip');
    });
  }

  /* ---------------- card entrance cascade (first reveal only) ---------------- */
  function mountEntrance() {
    const grid = $('#grid');
    if (!grid || reduce || !('IntersectionObserver' in window)) return;
    let seen = 0;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const card = en.target;
        io.unobserve(card);
        card.style.setProperty('--d', Math.min(seen, 11) * 35 + 'ms');
        card.classList.add('in');
        seen++;
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    $$('.card', grid).forEach(c => io.observe(c));
  }

  /* ---------------- filter rise animation ---------------- */
  function mountFilterRise() {
    if (reduce) return;
    let n = 0;
    document.addEventListener('sg:filter', () => {
      const grid = $('#grid');
      if (!grid) return;
      n = 0;
      $$('.card', grid).forEach(card => {
        if (card.hidden) return;
        card.classList.remove('rise');
        card.style.setProperty('--d', Math.min(n++, 14) * 18 + 'ms');
        card.classList.add('rise');
      });
    });
  }

  /* ---------------- home: live poster strip ---------------- */
  function mountHomeStrip() {
    const hero = $('.home-hero');
    if (!hero || !SG.styles || reduce) return;
    const strip = document.createElement('div');
    strip.className = 'hero-strip';
    strip.setAttribute('aria-hidden', 'true');
    const track = document.createElement('div');
    track.className = 'strip-track';
    strip.appendChild(track);
    const lede = $('.lede', hero);
    if (lede && lede.nextSibling) hero.insertBefore(strip, lede.nextSibling);
    else if (lede) hero.appendChild(strip);

    const pick = [];
    const all = SG.styles;
    const step = Math.max(1, Math.floor(all.length / 9));
    for (let i = 0; i < all.length && pick.length < 9; i += step) pick.push(all[i]);

    const build = (group) => {
      pick.forEach(item => {
        const card = document.createElement('div');
        card.className = 'strip-card';
        const c = document.createElement('canvas');
        c.width = 480; c.height = 320;
        const ctx = c.getContext('2d');
        try { item.poster(ctx, 480, 320); } catch (e) {}
        const label = document.createElement('b');
        label.textContent = item.name;
        card.appendChild(c);
        card.appendChild(label);
        group.appendChild(card);
      });
    };
    const g1 = document.createElement('div'); g1.className = 'strip-group'; build(g1);
    const g2 = document.createElement('div'); g2.className = 'strip-group'; build(g2);
    track.appendChild(g1);
    track.appendChild(g2);
  }

  /* ---------------- init ---------------- */
  function init() {
    mountScrollUi();
    mountSpotlight();
    mountAudio();
    mountSearchKeys();
    mountModalNav();
    mountFavFeedback();
    mountEntrance();
    mountFilterRise();
    mountHomeStrip();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
