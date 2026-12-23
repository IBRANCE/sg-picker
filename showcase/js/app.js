/* Gallery: cards, filters, modal, shortlist, random pairing. */
(function () {
  const SG = window.SG;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const MODULES = [
    { key: 'style', label: '画风', el: 'grid-style', items: SG.styles, families: SG.styleFamilies },
    { key: 'play', label: '玩法', el: 'grid-play', items: SG.games, families: SG.gameFamilies },
    { key: 'design', label: '美术设计', el: 'grid-design', items: SG.designSites, families: SG.designFamilies },
    { key: 'music', label: '音乐', el: 'grid-music', items: SG.musicSites, families: SG.musicFamilies }
  ];
  const FAMILY_NAME = {};
  SG.styleFamilies.forEach(f => { FAMILY_NAME['style:' + f.id] = f.name; });
  SG.gameFamilies.forEach(f => { FAMILY_NAME['play:' + f.id] = f.name; });
  SG.designFamilies.forEach(f => { FAMILY_NAME['design:' + f.id] = f.name; });
  SG.musicFamilies.forEach(f => { FAMILY_NAME['music:' + f.id] = f.name; });
  SG.resourceFamilies.forEach(f => { FAMILY_NAME['res:' + f.id] = f.name; });
  const SUB_NAME = {};
  SG.resourceFamilies.forEach(f => (f.subs || []).forEach(s => { SUB_NAME['res:' + f.id + ':' + s.id] = s.name; }));

  const state = {
    style: { family: 'all', q: '' },
    play: { family: 'all', q: '' },
    design: { family: 'all', q: '' },
    music: { family: 'all', q: '' }
  };

  /* ---------------- resource tabs ---------------- */
  const RESOURCE_TABS = [
    { key: 'res2d', families: ['2d', 'font', 'ui'], label: '2D / 视觉', index: '05', desc: '2D 素材、字体与图标 / UI。先按素材类型选，再按用途细分；精灵表、瓦片、角色场景、调色板都在这里。' },
    { key: 'res3d', families: ['3d', 'tex'], label: '3D / 材质', index: '06', desc: '3D 模型、绑定 / 动作，以及 PBR 材质和 HDRI 环境。' },
    { key: 'restool', families: ['tool'], label: '工具 / 引擎', index: '07', desc: '2D / 3D 引擎、Web 3D、建模与像素编辑器。' },
    { key: 'resmarket', families: ['market', 'inspo'], label: '市场 / 发行', index: '08', desc: '综合素材市场、引擎商店、3D / Blender 市场，以及独立游戏与 H5 发行平台。' },
    { key: 'res', families: ['cn'], label: '资源站', index: '09', desc: '拆不进单一类型的综合 / 中文站：媒体、视频、约稿与综合素材。' }
  ];
  // Steam data sites: external-link directory, rendered before the asset/resource tabs.
  const STEAM_TABS = [
    {
      key: 'steamdata', families: ['steam'], label: 'Steam 数据站', index: '10',
      desc: '不做二次分析，只做跳转：SteamDB 查价格史与在线人数、SteamSpy / Gamalytic / VGI 看销量与收入估算、Steam 250 看榜单、SteamPeek 找相似竞品、SteamGridDB 找封面视觉参考。全部外链直达，点击新标签打开。',
      banner: '<span><b>只做跳转</b> 不做二次分析、不自建数据，外链直达原站</span><span><b>口径不同</b> 销量 / 收入均为第三方估算，非官方数据</span><span><b>收费</b> 多数站点免费查概览，深度历史与导出需订阅</span><span><b>网络</b> SteamDB 有 Cloudflare 验证，海外站点可能需要合适网络</span>',
      note: '以上均为第三方站点，链接会离开本页。本站不代理、不镜像、不做二次分析，数据与估算归各站点所有；本次收录核验：2026-12-23。'
    }
  ];

  function mountResourceGroup(defs, rootId) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const navWrap = document.querySelector('.module-nav .wrap');
    const howLink = navWrap ? navWrap.querySelector('a[href="#how"]') : null;
    defs.forEach(def => {
      const fams = def.families.map(id => SG.resourceFamilies.find(f => f.id === id)).filter(Boolean);
      if (!fams.length) return;
      const items = SG.resources.filter(r => fams.some(f => f.id === r.family));
      const single = fams.length === 1;
      MODULES.push({
        key: def.key, label: def.label, el: 'grid-' + def.key, items,
        families: fams, single, familyId: single ? fams[0].id : 'all', resource: true
      });
      state[def.key] = { family: single ? fams[0].id : 'all', sub: 'all', q: '' };
      fams.forEach(family => {
        FAMILY_NAME[def.key + ':' + family.id] = family.name;
        (family.subs || []).forEach(s => {
          SUB_NAME[def.key + ':' + family.id + ':' + s.id] = s.name;
        });
      });
      const section = document.createElement('section');
      section.className = 'module';
      section.id = def.key;
      section.innerHTML = `
        <div class="module-head">
          <span class="index">${def.index}</span>
          <div>
            <h2>${def.label}</h2>
            <p>${def.desc}</p>
          </div>
          <span class="count" data-count="${def.key}"></span>
        </div>
        <div class="res-banner">
          ${def.banner || '<span><b>外链直达</b> 新标签打开，保留当前选型页</span><span><b>授权自查</b> 免费 ≠ 可商用，逐条看 License</span><span><b>只收常用</b> 死链、纯导航、无实质内容不收；需登录会标注</span>'}
        </div>
        <div class="toolbar">
          <div class="filters" data-filters="${def.key}" hidden></div>
          <label class="search-wrap">
            <span>⌕</span>
            <input class="search" type="search" data-search="${def.key}" placeholder="搜${def.label} / 用途 / 授权" aria-label="搜索${def.label}">
          </label>
        </div>
        <div class="subfilters" data-subfilters="${def.key}" aria-label="${def.label}细分"></div>
        <div class="grid res-grid" id="grid-${def.key}"></div>
        <p class="res-disclaimer">${def.note || '以上均为第三方站点，链接会离开本页。本站不代理、不镜像、不保证第三方内容的持续可用；下载与商用授权以目标站点为准。本次收录核验：2026-12-23。'}</p>`;
      root.appendChild(section);
      if (navWrap) {
        const a = document.createElement('a');
        a.href = '#' + def.key;
        a.innerHTML = `<i></i>${def.label}`;
        navWrap.insertBefore(a, howLink);
      }
    });
  }

  function mountResourceTabs() {
    mountSteamTab();
    mountResourceGroup(RESOURCE_TABS, 'resource-sections');
  }

  function mountSteamTab() {
    mountResourceGroup(STEAM_TABS, 'steam-data-section');
  }

  mountResourceTabs();

  /* ---------------- toast ---------------- */
  let toastTimer = 0;
  SG.toast = function (msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  };

  /* ---------------- poster rendering ---------------- */
  const PIXELED = new Set(['pixel', 'pixel16', 'pixel1', 'isopixel', 'ascii', 'voxel', 'ps1', 'crt']);
  const isPixeled = (item) => PIXELED.has(item.id) || PIXELED.has(item.cyId);

  function paintCanvas(canvas, item, kind, mult) {
    const W = 480, H = 320;
    canvas.width = Math.round(W * mult);
    canvas.height = Math.round(H * mult);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const octx = off.getContext('2d');
    octx.save();
    try {
      item.poster(octx, W, H);
    } catch (err) {
      console.error('poster failed:', kind, item.id, err);
      octx.fillStyle = '#1a2233'; octx.fillRect(0, 0, W, H);
      octx.fillStyle = '#ff7a59'; octx.fillRect(0, H - 6, W, 6);
    }
    octx.restore();
    ctx.imageSmoothingEnabled = !isPixeled(item);
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  }

  function paintModal(canvas, item, kind) {
    const W = 480, H = 320;
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const octx = off.getContext('2d');
    try { item.poster(octx, W, H); }
    catch (err) {
      console.error('poster failed:', kind, item.id, err);
      octx.fillStyle = '#1a2233'; octx.fillRect(0, 0, W, H);
    }
    ctx.imageSmoothingEnabled = !isPixeled(item);
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  }

  /* ---------------- favourites ---------------- */
  const FAV_KEY = 'sg.picker.favs.v1';
  let favs = new Set();
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (raw) JSON.parse(raw).forEach(k => favs.add(k));
  } catch (e) {}
  const fkey = (kind, id) => kind + ':' + id;

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch (e) {}
    syncFavUI();
  }
  function toggleFav(kind, id) {
    const k = fkey(kind, id);
    if (favs.has(k)) favs.delete(k); else favs.add(k);
    saveFavs();
    SG.toast(favs.has(k) ? '已加入短名单' : '已从短名单移除');
  }
  function syncFavUI() {
    const n = favs.size;
    const pill = $('#fav-count');
    if (pill) pill.textContent = n;
    const tray = $('#tray');
    const tc = $('#tray-count');
    if (tc) tc.textContent = n;
    if (tray) tray.hidden = n === 0;
    $$('.fav').forEach(btn => {
      const on = favs.has(btn.dataset.fav);
      btn.classList.toggle('on', on);
      btn.textContent = on ? '★' : '☆';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const mf = $('#modal-fav');
    if (mf && mf.dataset.fav) {
      const on = favs.has(mf.dataset.fav);
      mf.textContent = on ? '★ 已加入' : '☆ 短名单';
      mf.classList.toggle('on', on);
    }
  }

  /* ---------------- filters ---------------- */
  function buildSubFilters(mod) {
    const host = document.querySelector(`[data-subfilters="${mod.key}"]`);
    if (!host) return;
    const st = state[mod.key];
    const fam = mod.families.find(f => f.id === st.family);
    host.innerHTML = '';
    if (!fam || !fam.subs) {
      const hint = document.createElement('span');
      hint.className = 'sub-hint';
      hint.textContent = st.q ? '搜索会跨全部细分类型' : '选一个大类，查看按用途细分的站点';
      host.appendChild(hint);
      return;
    }
    const mk = (id, label, n) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.type = 'button';
      b.dataset.sub = id;
      b.innerHTML = `${label} <b>${n}</b>`;
      return b;
    };
    const total = mod.items.filter(i => i.family === fam.id).length;
    host.appendChild(mk('all', '全部细分', total));
    fam.subs.forEach(s => {
      const n = mod.items.filter(i => i.family === fam.id && i.sub === s.id).length;
      if (n) host.appendChild(mk(s.id, s.name, n));
    });
    $$('.chip', host).forEach(c => c.classList.toggle('active', c.dataset.sub === st.sub));
  }

  function buildFilters(mod) {
    const host = document.querySelector(`[data-filters="${mod.key}"]`);
    if (!host) return;
    if (!mod.single) {
      const all = document.createElement('button');
      all.className = 'chip active';
      all.type = 'button';
      all.dataset.family = 'all';
      all.innerHTML = `全部 <b>${mod.items.length}</b>`;
      host.appendChild(all);
      mod.families.forEach(f => {
        const n = mod.items.filter(i => i.family === f.id).length;
        if (!n) return;
        const b = document.createElement('button');
        b.className = 'chip';
        b.type = 'button';
        b.dataset.family = f.id;
        b.innerHTML = `<i style="background:${f.accent || 'var(--ac)'}"></i>${f.name} <b>${n}</b>`;
        host.appendChild(b);
      });
    }
    const subHost = document.querySelector(`[data-subfilters="${mod.key}"]`);
    if (subHost) {
      subHost.addEventListener('click', (e) => {
        const b = e.target.closest('.chip');
        if (!b) return;
        state[mod.key].sub = b.dataset.sub || 'all';
        $$('.chip', subHost).forEach(x => x.classList.toggle('active', x === b));
        applyFilter(mod);
      });
    }
    buildSubFilters(mod);
    host.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      $$('.chip', host).forEach(x => x.classList.toggle('active', x === b));
      state[mod.key].family = b.dataset.family;
      if (state[mod.key].sub !== undefined) state[mod.key].sub = 'all';
      buildSubFilters(mod);
      applyFilter(mod);
    });
    const search = document.querySelector(`[data-search="${mod.key}"]`);
    if (search) {
      search.addEventListener('input', () => {
        const q = search.value.trim().toLowerCase();
        state[mod.key].q = q;
        // Searching should look across all families, not silently stay inside a filter.
        if (q) {
          if (!mod.single) {
            state[mod.key].family = 'all';
            $$('.chip', host).forEach(c => c.classList.toggle('active', c.dataset.family === 'all'));
          }
          if (state[mod.key].sub !== undefined) state[mod.key].sub = 'all';
        }
        buildSubFilters(mod);
        applyFilter(mod);
      });
    }
  }

  function match(item, key) {
    const st = state[key];
    if (st.family !== 'all' && item.family !== st.family) return false;
    if (st.sub && st.sub !== 'all' && item.sub !== st.sub) return false;
    if (!st.q) return true;
    const hay = [item.name, item.en, item.blurb, item.pricing, item.lang, item.url, ...(item.tags || []), FAMILY_NAME[key + ':' + item.family] || '', SUB_NAME[key + ':' + item.family + ':' + item.sub] || ''].join(' ').toLowerCase();
    return hay.includes(st.q);
  }

  function applyFilter(mod) {
    let shown = 0;
    $$('.card', document.getElementById(mod.el)).forEach(card => {
      const item = mod.items.find(i => i.id === card.dataset.id);
      const on = item ? match(item, mod.key) : false;
      card.hidden = !on;
      if (on) shown++;
    });
    const countEl = document.querySelector(`[data-count="${mod.key}"]`);
    if (countEl) countEl.textContent = shown === mod.items.length
      ? `${mod.items.length} ${(mod.key === 'res' || mod.key === 'design' || mod.key === 'music' || mod.resource) ? '个' : '条'}`
      : `${shown} / ${mod.items.length}`;
  }

  /* ---------------- cards ---------------- */
  function buildCards() {
    MODULES.forEach(mod => {
      const grid = document.getElementById(mod.el);
      if (!grid) return;
      const frag = document.createDocumentFragment();
      mod.items.forEach((item, i) => {
        if (mod.key === 'res' || mod.key === 'design' || mod.key === 'music' || mod.resource) {
          const link = document.createElement('a');
          link.className = 'card res-card' + (mod.key === 'design' ? ' design-card' : '') + (mod.key === 'music' ? ' music-card' : '');
          link.href = item.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.dataset.kind = mod.key;
          link.dataset.id = item.id;
          link.dataset.family = item.family;
          link.dataset.sub = item.sub || '';
          const subLabel = item.sub ? ` · ${SUB_NAME[mod.key + ':' + item.family + ':' + item.sub] || item.sub}` : '';
          let host = item.url;
          try { host = new URL(item.url).hostname.replace(/^www\./, ''); } catch (e) {}
          const priceClass = item.pricing === '免费' ? 'free' : item.pricing === '付费' ? 'paid' : 'mixed';
          link.innerHTML = `
            <div class="res-head" style="--rc:${(mod.families.find(f => f.id === item.family) || {}).accent || 'var(--ac)'}">
              <span class="res-mark">${item.name.slice(0, 1).toUpperCase()}</span>
              <span class="res-cat">${FAMILY_NAME[mod.key + ':' + item.family] || '资源'}${subLabel}</span>
              <span class="res-arrow">↗</span>
            </div>
            <div class="card-body">
              <h3>${item.name}</h3>
              <span class="res-host">${host}</span>
              <p>${item.blurb}</p>
              <div class="tags">
                <span class="price ${priceClass}">${item.pricing}</span>
                <span>${item.lang}</span>
                ${(item.tags || []).slice(0, 2).map(t => `<span>${t}</span>`).join('')}
              </div>
              <p class="res-note">${item.note || ''}</p>
            </div>`;
          frag.appendChild(link);
          return;
        }
        const card = document.createElement('article');
        card.className = 'card';
        card.tabIndex = 0;
        card.dataset.kind = mod.key;
        card.dataset.id = item.id;
        card.dataset.family = item.family;
        const badge = mod.key === 'play' ? (item.playable ? '<span class="badge play">可玩</span>' : '<span class="badge">说明</span>') : `<span class="badge fam">${FAMILY_NAME[mod.key + ':' + item.family] || ''}</span>`;
        card.innerHTML = `
          <div class="thumb">
            <canvas aria-hidden="true"></canvas>
            <span class="num">${String(i + 1).padStart(2, '0')}</span>
            ${badge}
            <button class="fav" type="button" aria-label="加入短名单" data-fav="${mod.key}:${item.id}">☆</button>
          </div>
          <div class="card-body">
            <h3>${item.name}</h3>
            <p>${item.blurb}</p>
            <div class="tags">${(item.tags || []).slice(0, 3).map(t => `<span>${t}</span>`).join('')}</div>
          </div>`;
        const fav = $('.fav', card);
        fav.addEventListener('click', (e) => { e.stopPropagation(); toggleFav(mod.key, item.id); });
        card.addEventListener('click', () => openItem(mod.key, item));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openItem(mod.key, item); }
        });
        frag.appendChild(card);
      });
      grid.appendChild(frag);
      buildFilters(mod);
      applyFilter(mod);
    });
    syncFavUI();
    const resTotal = SG.resources.length;
    const designTotal = SG.designSites.length;
    const musicTotal = SG.musicSites.length;
    const total = SG.styles.length + SG.games.length + designTotal + musicTotal + resTotal;
    const resEl = document.querySelector('[data-res-total]');
    if (resEl) resEl.textContent = String(resTotal);
    const designEl = document.querySelector('[data-design-total]');
    if (designEl) designEl.textContent = String(designTotal);
    const musicEl = document.querySelector('[data-music-total]');
    if (musicEl) musicEl.textContent = String(musicTotal);
    const navNote = document.querySelector('#nav-note');
    if (navNote) navNote.textContent = `${MODULES.length} 区 · ${total} 项`;
    lazyPaint();
  }

  function lazyPaint() {
    const cards = $$('.card');
    const paintCard = (card) => {
      const canvas = $('canvas', card);
      if (!canvas || canvas.dataset.painted) return;
      const kind = card.dataset.kind;
      const mod = MODULES.find(m => m.key === kind);
      const item = mod && mod.items.find(i => i.id === card.dataset.id);
      if (!item) return;
      const mult = Math.min(SG.dpr(), 1.5);
      paintCanvas(canvas, item, kind, mult);
      canvas.dataset.painted = '1';
    };
    if (!('IntersectionObserver' in window)) { cards.forEach(paintCard); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        paintCard(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '500px 0px' });
    cards.forEach(c => io.observe(c));
    // after filters, newly visible cards may already be inside the root margin
    const sweep = () => {
      cards.forEach(c => {
        if (c.hidden || c.querySelector('canvas')?.dataset.painted) return;
        const r = c.getBoundingClientRect();
        if (r.top < innerHeight + 500 && r.bottom > -500) paintCard(c);
      });
    };
    document.querySelectorAll('.chip, .search').forEach(el => el.addEventListener('click', () => setTimeout(sweep, 30)));
    window.addEventListener('scroll', sweep, { passive: true });
    setTimeout(sweep, 60);
  }

  /* ---------------- modal ---------------- */
  const modal = $('#modal');
  const mStage = $('#modal-stage');
  const mPanel = $('#modal-panel');
  const mName = $('#modal-name');
  const mKicker = $('#modal-kicker');
  const mFav = $('#modal-fav');
  let live = null;

  const chips = (arr) => arr && arr.length ? `<div class="chips">${arr.map(t => `<span>${t}</span>`).join('')}</div>` : '';
  const meta = (rows) => `<dl class="meta">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const pal = (arr) => `<div class="palette">${(arr || []).map(c => `<i style="background:${c}"><span>${c.replace('#', '')}</span></i>`).join('')}</div>`;

  function panelStyle(item) {
    if (item.cy) {
      const cy = item.cy;
      return `
        <p class="blurb">${cy.desc}</p>
        ${chips(item.tags)}
        ${pal(item.palette)}
        ${meta([
          ['画法要点', cy.how],
          ['适合玩法', cy.play],
          ['系列一致性', cy.consistency],
          ['风险', cy.risk],
          ['落地成本', `成本 ${cy.meta.cost} · 与现有 Canvas 管线契合 ${cy.meta.fit} · 动效友好 ${cy.meta.motion}`]
        ])}
        <p class="note">场景：守株待兔。成语画风是「画风」里的一个小类，和主陈列的月亮、山、树、猫场景分开对照。</p>`;
    }
    return `
      <p class="blurb">${item.blurb}</p>
      ${chips(item.tags)}
      ${pal(item.palette)}
      ${meta(item.spec || [])}
      ${item.refs && item.refs.length ? `<h3 class="sub">参考作品</h3>${chips(item.refs)}` : ''}
      ${item.fit && item.fit.length ? `<h3 class="sub">适配玩法</h3>${chips(item.fit)}` : ''}
      <p class="note">${item.note || ''}</p>
      <p class="tip"><b>看这里：</b>70 张主卡画的是同一个场景（月亮、山、树、猫），只换画法；成语画风小类 46 张画的是另一个场景（守株待兔）。风格是<b>媒介 × 线条 × 色盘 × 材质 × 时代</b>的组合，不是单一标签。</p>`;
  }

  function panelGame(item) {
    const loop = item.loop && item.loop.length ? `
      <h3 class="sub">核心循环</h3>
      <div class="loop">
        ${item.loop.map((s, i) => `<div><b>${s}</b>${i < 2 ? '<span>→</span>' : ''}</div>`).join('')}
      </div>` : '';
    return `
      <p class="blurb">${item.blurb}</p>
      ${chips(item.tags)}
      ${loop}
      ${meta([
        item.duration && ['一局', item.duration],
        item.input && ['输入', item.input]
      ])}
      ${item.hook ? `<h3 class="sub">Feed → 详情页</h3><p class="note">${item.hook}</p>` : ''}
      ${item.refs && item.refs.length ? `<h3 class="sub">参考作品</h3>${chips(item.refs)}` : ''}
      ${item.variants && item.variants.length ? `<h3 class="sub">可加的变化</h3>${chips(item.variants)}` : ''}
      <p class="note">${item.note || ''}</p>
      <p class="tip"><b>${item.playable ? '怎么试：' : '这条为什么只给说明：'}</b>${item.playable
        ? '直接在左边操作。结束后点一下画面即可重开；Esc 关闭。原型按竖屏 480×600 设计（竖屏玩法）。'
        : '同屏说明比硬做一个半成品更有用。这张卡是机制拆解，选中后我再落成可玩原型。'}</p>`;
  }

  function openItem(kind, item) {
    const mod = MODULES.find(m => m.key === kind);
    if (kind === 'res' || kind === 'design' || kind === 'music' || (mod && mod.resource)) { window.open(item.url, '_blank', 'noopener'); return; }
    if (modal.open) { cleanup(); modal.close(); }
    mName.textContent = item.name;
    mKicker.textContent = (kind === 'style' ? (item.cy ? '01 · 画风 · 成语画风' : '01 · 画风') : '02 · 玩法') + (item.en ? '  /  ' + item.en : '');
    mFav.dataset.fav = fkey(kind, item.id);
    mStage.innerHTML = '';
    mPanel.innerHTML = '';
    syncFavUI();

    const box = document.createElement('div');
    box.className = 'stage-box';
    mStage.appendChild(box);
    live = { kind, item, instance: null };

    if (kind === 'play' && item.mount) {
      box.classList.add('play-box');
      box.style.width = 'min(100%, 380px)';
      mPanel.innerHTML = panelGame(item);
      live.instance = item.mount(box);
    } else {
      box.style.width = kind === 'style' ? 'min(100%, 680px)' : 'min(100%, 640px)';
      mPanel.innerHTML = kind === 'style' ? panelStyle(item) : panelGame(item);
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.borderRadius = '14px';
      canvas.style.aspectRatio = '3 / 2';
      box.appendChild(canvas);
      paintModal(canvas, item, kind);
    }

    modal.showModal();
    document.body.style.overflow = 'hidden';
  }

  function cleanup() {
    if (live && live.instance && live.instance.destroy) {
      try { live.instance.destroy(); } catch (e) { console.error(e); }
    }
    live = null;
    mStage.innerHTML = '';
  }

  mFav.addEventListener('click', () => {
    if (!live) return;
    toggleFav(live.kind, live.item.id);
  });
  $('#modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    if (modal.open) return;
    cleanup();
    document.body.style.overflow = '';
  });

  /* ---------------- shortlist ---------------- */
  const sheet = $('#shortlist');
  function renderShortlist() {
    const body = $('#shortlist-body');
    if (!body) return;
    if (!favs.size) {
      body.innerHTML = '<p class="empty">还没有收藏。点卡片右上角的 ☆，把画风和玩法收进来。</p>';
      return;
    }
    body.innerHTML = MODULES.map(mod => {
      const list = mod.items.filter(i => favs.has(fkey(mod.key, i.id)));
      if (!list.length) return '';
      return `<section class="sl-group">
        <h4>${mod.label} <span>${list.length}</span></h4>
        ${list.map(it => `
          <div class="sl-item" data-kind="${mod.key}" data-id="${it.id}">
            <i style="background:${(mod.families.find(f => f.id === it.family) || {}).accent || 'var(--ac)'}"></i>
            <div><b>${it.name}</b><span>${it.blurb}</span></div>
            <button type="button" class="sl-remove" aria-label="移除" data-remove="${mod.key}:${it.id}">✕</button>
          </div>`).join('')}
      </section>`;
    }).join('');
    $$('.sl-item', body).forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.sl-remove')) return;
        const mod = MODULES.find(m => m.key === row.dataset.kind);
        const item = mod.items.find(i => i.id === row.dataset.id);
        sheet.close();
        openItem(mod.key, item);
      });
    });
    $$('.sl-remove', body).forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      favs.delete(b.dataset.remove);
      saveFavs();
      renderShortlist();
    }));
  }
  function exportList() {
    const lines = ['# 选型短名单', '', `日期：${new Date().toISOString().slice(0, 10)}`, ''];
    MODULES.forEach(mod => {
      const list = mod.items.filter(i => favs.has(fkey(mod.key, i.id)));
      if (!list.length) return;
      lines.push(`## ${mod.label}`, '');
      list.forEach(it => {
        lines.push(`### ${it.name}${it.en ? ' · ' + it.en : ''}`);
        lines.push(it.blurb);
        if (it.tags) lines.push(`- 标签：${it.tags.join(' / ')}`);
        if (it.loop) lines.push(`- 循环：${it.loop.join(' → ')}`);
        if (it.duration) lines.push(`- 一局：${it.duration}`);
        if (it.input) lines.push(`- 输入：${it.input}`);
        if (it.refs) lines.push(`- 参考：${it.refs.join(' / ')}`);
        if (it.fit) lines.push(`- 适配：${it.fit.join(' / ')}`);
        if (it.cy) {
          lines.push(`- 画法要点：${it.cy.how}`);
          lines.push(`- 适合玩法：${it.cy.play}`);
          lines.push(`- 系列一致性：${it.cy.consistency}`);
          lines.push(`- 风险：${it.cy.risk}`);
        }
        if (it.hook) lines.push(`- Feed：${it.hook}`);
        lines.push('');
      });
    });
    if (!favs.size) lines.push('（空）');
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sg-selection-' + new Date().toISOString().slice(0, 10) + '.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    SG.toast('清单已导出');
  }

  $('#shortlist-btn').addEventListener('click', () => { renderShortlist(); sheet.showModal(); });
  $('#shortlist-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  $('#export-btn').addEventListener('click', exportList);
  $('#clear-btn').addEventListener('click', () => {
    favs.clear(); saveFavs(); renderShortlist(); SG.toast('已清空');
  });
  $('#tray-btn').addEventListener('click', () => { renderShortlist(); sheet.showModal(); });

  /* ---------------- random pairing ---------------- */
  function randomPair() {
    const style = SG.styles[Math.floor(Math.random() * SG.styles.length)];
    const game = SG.games[Math.floor(Math.random() * SG.games.length)];
    const host = $('#pitch');
    host.hidden = false;
    host.innerHTML = `
      <span class="pitch-k">随机一组</span>
      <button type="button" class="pitch-item" data-k="style" data-id="${style.id}">
        <i style="background:${(SG.styleFamilies.find(f => f.id === style.family) || {}).accent || 'var(--ac)'}"></i>
        <b>${style.name}</b><em>${style.tags.join(' · ')}</em>
      </button>
      <span class="pitch-x">×</span>
      <button type="button" class="pitch-item" data-k="play" data-id="${game.id}">
        <i style="background:${(SG.gameFamilies.find(f => f.id === game.family) || {}).accent || 'var(--ac)'}"></i>
        <b>${game.name}</b><em>${game.tags.join(' · ')}</em>
      </button>
      <span class="pitch-hint">点任一侧看细节</span>`;
    $$('.pitch-item', host).forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.k;
      const mod = MODULES.find(m => m.key === kind);
      const item = mod.items.find(i => i.id === btn.dataset.id);
      openItem(kind, item);
    }));
  }
  $('#pitch-btn').addEventListener('click', randomPair);

  /* ---------------- nav ---------------- */
  const links = $$('.module-nav a').filter(a => (a.getAttribute('href') || '').startsWith('#'));
  const navHead = $('.module-nav');
  const navOffset = () => (navHead ? navHead.offsetHeight : 0) + 12;
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  let activeHash = '';

  function setActive(hash) {
    if (hash === activeHash) return;
    activeHash = hash;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === hash));
  }

  let lockUntil = 0;
  function scrollToHash(hash, push) {
    const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!target) return false;
    const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navOffset());
    // Behavior "instant": CSS scroll-behavior:smooth would otherwise animate across ~35k px and feel stuck.
    lockUntil = performance.now() + 600;
    window.scrollTo({ top: y, behavior: 'instant' });
    if (push && location.hash !== hash) history.pushState(null, '', hash);
    setActive(hash);
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    return true;
  }

  links.forEach(a => {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (scrollToHash(a.getAttribute('href'), true)) e.preventDefault();
    });
  });
  window.addEventListener('popstate', () => scrollToHash(location.hash, false));
  window.addEventListener('hashchange', () => scrollToHash(location.hash, false));
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    requestAnimationFrame(() => scrollToHash(location.hash, false));
  }

  // Active nav item = last section whose top has crossed the sticky nav.
  let navTick = 0;
  function syncActiveFromScroll() {
    navTick = 0;
    if (performance.now() < lockUntil) return;
    const line = navOffset() + 4;
    let current = sections[0] ? '#' + sections[0].id : '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= line) current = '#' + sec.id;
    }
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 2 && sections.length) {
      current = '#' + sections[sections.length - 1].id;
    }
    setActive(current);
  }
  window.addEventListener('scroll', () => {
    if (navTick) return;
    navTick = requestAnimationFrame(syncActiveFromScroll);
  }, { passive: true });
  syncActiveFromScroll();

  buildCards();
})();
