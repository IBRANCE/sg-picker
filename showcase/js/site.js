/* sg-picker multi-page site: chrome, catalog rendering, modal, shortlist. */
(function () {
  const SG = window.SG = window.SG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------------- page registry ---------------- */
  const resourcePage = (key, file, index, label, accent, ids, search, blurb) => ({
    key, file, index, label, accent, kind: 'resource', noun: '个', search, blurb,
    data: () => ({
      items: (SG.resources || []).filter(r => ids.includes(r.family)),
      families: (SG.resourceFamilies || []).filter(f => ids.includes(f.id))
    }),
    stats: (items, families) => ({
      total: items.length,
      families: families.length,
      subs: families.reduce((a, f) => a + (f.subs || []).length, 0)
    })
  });

  const HOME = { key: 'home', file: 'index.html', index: '00', label: '总览', accent: '#eef1f7' };

  const PAGES = [
    {
      key: 'style', file: 'style.html', index: '01', label: '画风', accent: '#ff7a59',
      kind: 'art', noun: '张', search: '搜画风 / 标签 / 作品',
      blurb: '116 张 Canvas 画风样板：月亮、山、树、猫的 70 种画法，加守株待兔的 46 种成语画风。',
      data: () => ({ items: SG.styles, families: SG.styleFamilies }),
      stats: (items, families) => ({
        total: items.length,
        families: families.length,
        main: items.filter(s => !s.cyId).length,
        cy: items.filter(s => s.cyId).length
      })
    },
    {
      key: 'play', file: 'play.html', index: '02', label: '玩法', accent: '#63e6b0',
      kind: 'game', noun: '条', search: '搜玩法 / 标签 / 作品',
      blurb: '60 个机制条目，从街机到模拟经营；8 个可玩竖屏原型直接在详情里操作。',
      data: () => ({ items: SG.games, families: SG.gameFamilies }),
      stats: (items, families) => ({
        total: items.length,
        families: families.length,
        playable: items.filter(g => g.playable).length
      })
    },
    {
      key: 'design', file: 'design.html', index: '03', label: '美术设计', accent: '#ff8fb1',
      kind: 'link', cardClass: 'design-card', noun: '个', search: '搜站点 / 风格 / 作品类型',
      blurb: '看作品的方向与完成度：游戏美术、插画、平面 / 品牌、UI、3D / 影视、摄影色彩、中文设计、个人作品集与奖项。',
      data: () => ({ items: SG.designSites, families: SG.designFamilies }),
      stats: (items, families) => ({ total: items.length, families: families.length })
    },
    {
      key: 'music', file: 'music.html', index: '04', label: '音乐', accent: '#6fd3ff',
      kind: 'link', cardClass: 'music-card', noun: '个', search: '搜音乐站 / 用途 / 授权',
      blurb: '完整曲库、游戏 OST、音效片段、8-bit、日系免费配乐、生成工具与付费订阅。',
      data: () => ({ items: SG.musicSites, families: SG.musicFamilies }),
      stats: (items, families) => ({ total: items.length, families: families.length })
    },
    resourcePage('res2d', 'res2d.html', '05', '2D / 视觉', '#6fd3ff', ['2d', 'font', 'ui'],
      '搜 2D / 字体 / UI / 授权',
      '2D 素材、字体与图标 / UI。先按素材类型选，再按用途细分；精灵表、瓦片、角色场景、调色板都在这里。'),
    resourcePage('res3d', 'res3d.html', '06', '3D / 材质', '#b79bff', ['3d', 'tex'],
      '搜 3D / 材质 / HDRI / 授权',
      '3D 模型、绑定 / 动作，以及 PBR 材质和 HDRI 环境。'),
    resourcePage('restool', 'restool.html', '07', '工具 / 引擎', '#ffb86b', ['tool'],
      '搜工具 / 引擎 / 授权',
      '2D / 3D 引擎、Web 3D、建模与像素编辑器。'),
    resourcePage('resmarket', 'resmarket.html', '08', '市场 / 发行', '#f6c86a', ['market', 'inspo'],
      '搜市场 / 发行 / 授权',
      '综合素材市场、引擎商店、3D / Blender 市场，以及独立游戏与 H5 发行平台。'),
    resourcePage('res', 'res.html', '09', '资源站', '#ff4fa3', ['cn'],
      '搜资源站 / 媒体 / 约稿 / 授权',
      '拆不进单一类型的综合 / 中文站：媒体、视频、约稿与综合素材。'),
    resourcePage('flash', 'flash.html', '10', 'Flash 游戏', '#ff5a4f', ['flash'],
      '搜 Flash / 归档 / 反编译 / 重写',
      'Flash 游戏复刻资料：可玩归档、Ruffle 模拟器、FFDec 反编译、开源源码与 HTML5 重写框架。'),
    resourcePage('steamdata', 'steamdata.html', '11', 'Steam 数据站', '#6fd3ff', ['steam'],
      '搜 Steam 数据站 / 榜单 / 估算',
      '不做二次分析，只做跳转：查价格史、在线人数、销量估算、榜单与封面素材。'),
    {
      key: 'how', file: 'how.html', index: '12', label: '怎么读', accent: '#b79bff',
      kind: 'guide', blurb: '画风的五个坐标、玩法的四个坐标与选型顺序。'
    }
  ];
  const NAV = [HOME, ...PAGES];

  const KIND_LABEL = { style: '画风', play: '玩法' };
  const pageKey = document.body.dataset.page || 'home';
  const current = pageKey === 'home' ? HOME : PAGES.find(p => p.key === pageKey);
  if (!current) return;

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

  /* ---------------- favorites / shortlist storage ---------------- */
  const FAV_KEY = 'sg.picker.shortlist.v2';
  const OLD_FAV_KEY = 'sg.picker.favs.v1';
  const favs = new Map();

  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        Object.keys(obj || {}).forEach(k => { if (obj[k]) favs.set(k, obj[k]); });
        return;
      }
      const old = localStorage.getItem(OLD_FAV_KEY);
      if (old) {
        JSON.parse(old).forEach(k => {
          const ix = String(k).indexOf(':');
          if (ix < 1) return;
          const kind = k.slice(0, ix), id = k.slice(ix + 1);
          if (kind === 'style' || kind === 'play') favs.set(kind + ':' + id, { kind, id });
        });
      }
    } catch (e) {}
  }

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(Object.fromEntries(favs))); } catch (e) {}
    syncFavUI();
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

  function snapshot(item) {
    const fam = (catalog && catalog.families.find(f => f.id === item.family)) || {};
    const o = {
      kind: current.key, id: item.id, name: item.name, en: item.en, blurb: item.blurb,
      tags: item.tags, loop: item.loop, duration: item.duration, input: item.input,
      refs: item.refs, fit: item.fit, hook: item.hook,
      accent: fam.accent || current.accent
    };
    if (item.cy) o.cy = item.cy;
    return o;
  }

  function toggleFav(item) {
    const key = current.key + ':' + item.id;
    if (favs.has(key)) {
      favs.delete(key);
      SG.toast('已从短名单移除');
    } else {
      favs.set(key, snapshot(item));
      SG.toast('已加入短名单');
    }
    saveFavs();
  }

  /* ---------------- site chrome (static in each HTML) ---------------- */
  function bindChrome() {
    const nav = $('#nav');
    if (nav) {
      $$('a', nav).forEach(a => a.classList.toggle('on', a.getAttribute('href') === current.file));
    }
    const prev = $('#pager-prev');
    const next = $('#pager-next');
    if (prev && next && current.key !== 'home' && current.key !== 'how') {
      const ix = NAV.findIndex(p => p.key === current.key);
      const p = NAV[ix - 1] || NAV[0];
      const n = NAV[ix + 1] || NAV[0];
      prev.href = p.file;
      prev.lastElementChild.textContent = p.label;
      next.href = n.file;
      next.firstElementChild.textContent = ix + 1 < NAV.length ? '下一页 →' : '回到总览 →';
      next.lastElementChild.textContent = n.label;
    }
  }

  function bindOverlays() {
    const modal = $('#modal');
    const sheet = $('#shortlist');
    $('#shortlist-btn').addEventListener('click', () => { renderShortlist(); sheet.showModal(); });
    $('#shortlist-close').addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
    $('#export-btn').addEventListener('click', exportList);
    $('#clear-btn').addEventListener('click', () => { favs.clear(); saveFavs(); renderShortlist(); SG.toast('已清空'); });
    $('#tray-btn').addEventListener('click', () => { renderShortlist(); sheet.showModal(); });

    $('#modal-fav').addEventListener('click', () => { if (!live) return; toggleFav(live.item); });
    $('#modal-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', () => {
      if (modal.open) return;
      cleanup();
      document.body.style.overflow = '';
    });
  }

  /* ---------------- shortlist ---------------- */
  function renderShortlist() {
    const body = $('#shortlist-body');
    if (!body) return;
    if (!favs.size) {
      body.innerHTML = '<p class="empty">还没有收藏。在画风 / 玩法页点卡片右上角的 ☆，把条目收进来。</p>';
      return;
    }
    body.innerHTML = ['style', 'play'].map(kind => {
      const list = [...favs.values()].filter(e => e.kind === kind);
      if (!list.length) return '';
      return `<section class="sl-group">
        <h4>${KIND_LABEL[kind]} <span>${list.length}</span></h4>
        ${list.map(e => `
          <div class="sl-item" data-kind="${e.kind}" data-id="${e.id}">
            <i style="background:${e.accent || (kind === 'style' ? '#ff7a59' : '#63e6b0')}"></i>
            <div><b>${e.name || e.id}</b><span>${e.blurb || ''}</span></div>
            <button type="button" class="sl-remove" aria-label="移除" data-remove="${e.kind}:${e.id}">✕</button>
          </div>`).join('')}
      </section>`;
    }).join('');
    $$('.sl-item', body).forEach(row => {
      row.addEventListener('click', e => {
        if (e.target.closest('.sl-remove')) return;
        openFav(row.dataset.kind, row.dataset.id);
      });
    });
    $$('.sl-remove', body).forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      favs.delete(b.dataset.remove);
      saveFavs();
      renderShortlist();
    }));
  }

  function openFav(kind, id) {
    const sheet = $('#shortlist');
    if (current.key === kind && (current.kind === 'art' || current.kind === 'game') && catalog) {
      const item = catalog.items.find(i => i.id === id);
      if (item) { sheet.close(); openItem(item); return; }
    }
    const target = PAGES.find(p => p.key === kind);
    if (target) location.href = target.file + '?id=' + encodeURIComponent(id);
  }

  function exportList() {
    const lines = ['# 选型短名单', '', `日期：${new Date().toISOString().slice(0, 10)}`, ''];
    ['style', 'play'].forEach(kind => {
      const list = [...favs.values()].filter(e => e.kind === kind);
      if (!list.length) return;
      lines.push(`## ${KIND_LABEL[kind]}`, '');
      list.forEach(it => {
        lines.push(`### ${it.name || it.id}${it.en ? ' · ' + it.en : ''}`);
        if (it.blurb) lines.push(it.blurb);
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

  /* ---------------- poster rendering ---------------- */
  const PIXELED = new Set(['pixel', 'pixel16', 'pixel1', 'isopixel', 'ascii', 'voxel', 'ps1', 'crt']);
  const isPixeled = (item) => PIXELED.has(item.id) || PIXELED.has(item.cyId);

  function paintInto(canvas, item, mult) {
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
      console.error('poster failed:', item.id, err);
      octx.fillStyle = '#1a2233'; octx.fillRect(0, 0, W, H);
      octx.fillStyle = '#ff7a59'; octx.fillRect(0, H - 6, W, 6);
    }
    octx.restore();
    ctx.imageSmoothingEnabled = !isPixeled(item);
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  }

  /* ---------------- modal ---------------- */
  let live = null;
  let catalog = null;
  let itemByIdGlobal = new Map();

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
      <p class="tip"><b>看这里：</b>主场景画的是同一个场景（月亮、山、树、猫），只换画法；成语画风小类画的是另一个场景（守株待兔）。风格是<b>媒介 × 线条 × 色盘 × 材质 × 时代</b>的组合，不是单一标签。</p>`;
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

  function cleanup() {
    if (live && live.instance && live.instance.destroy) {
      try { live.instance.destroy(); } catch (e) { console.error(e); }
    }
    live = null;
    const mStage = $('#modal-stage');
    if (mStage) mStage.innerHTML = '';
  }

  function openItem(item) {
    const modal = $('#modal');
    if (!modal) return;
    if (modal.open) { cleanup(); modal.close(); }
    const kind = current.kind;
    const mStage = $('#modal-stage');
    const mPanel = $('#modal-panel');
    const mFav = $('#modal-fav');
    $('#modal-name').textContent = item.name;
    $('#modal-kicker').textContent = `${current.index} · ${current.label}` + (item.cy ? ' · 成语画风' : '') + (item.en ? '  /  ' + item.en : '');
    mFav.dataset.fav = current.key + ':' + item.id;
    mStage.innerHTML = '';
    mPanel.innerHTML = '';
    syncFavUI();

    const box = document.createElement('div');
    box.className = 'stage-box';
    mStage.appendChild(box);
    live = { item, instance: null };

    if (kind === 'game' && item.mount) {
      box.classList.add('play-box');
      box.style.width = 'min(100%, 380px)';
      mPanel.innerHTML = panelGame(item);
      live.instance = item.mount(box);
    } else {
      box.style.width = kind === 'art' ? 'min(100%, 680px)' : 'min(100%, 640px)';
      mPanel.innerHTML = kind === 'art' ? panelStyle(item) : panelGame(item);
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.borderRadius = '14px';
      canvas.style.aspectRatio = '3 / 2';
      box.appendChild(canvas);
      paintInto(canvas, item, 2);
    }

    modal.showModal();
    document.body.style.overflow = 'hidden';
    const pos = positionOf(item);
    modal.dataset.playable = (kind === 'game' && !!item.mount) ? '1' : '0';
    document.dispatchEvent(new CustomEvent('sg:item', { detail: { index: pos.index, total: pos.total, playable: modal.dataset.playable === '1' } }));
  }

  function visibleItems() {
    const grid = $('#grid');
    if (!grid) return [];
    return $$('.card', grid).filter(c => !c.hidden).map(c => itemByIdGlobal.get(c.dataset.id)).filter(Boolean);
  }

  function positionOf(item) {
    const list = visibleItems();
    const i = list.findIndex(x => x.id === item.id);
    return { index: i < 0 ? 0 : i + 1, total: list.length };
  }

  function stepItem(dir) {
    if (!live || !live.item) return;
    const list = visibleItems();
    const i = list.findIndex(x => x.id === live.item.id);
    if (i < 0 || list.length < 2) return;
    const next = list[(i + dir + list.length) % list.length];
    openItem(next);
  }

  /* ---------------- catalog rendering ---------------- */
  let sweep = null;

  function setupPainter(grid) {
    const cards = $$('.card', grid);
    const paintCard = (card) => {
      const canvas = $('canvas', card);
      if (!canvas || canvas.dataset.painted) return;
      const item = catalog.items.find(i => i.id === card.dataset.id);
      if (!item) return;
      const dpr = SG.dpr ? SG.dpr() : Math.min(window.devicePixelRatio || 1, 2);
      paintInto(canvas, item, Math.min(dpr, 1.5));
      canvas.dataset.painted = '1';
    };
    if (!('IntersectionObserver' in window)) {
      cards.forEach(paintCard);
      return () => {};
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        paintCard(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '500px 0px' });
    cards.forEach(c => io.observe(c));
    const sweepCards = () => {
      cards.forEach(c => {
        if (c.hidden) return;
        const canvas = $('canvas', c);
        if (!canvas || canvas.dataset.painted) return;
        const r = c.getBoundingClientRect();
        if (r.top < innerHeight + 500 && r.bottom > -500) paintCard(c);
      });
    };
    window.addEventListener('scroll', sweepCards, { passive: true });
    setTimeout(sweepCards, 60);
    return sweepCards;
  }

  function fillStats() {
    if (!current.stats || !catalog) return;
    const s = current.stats(catalog.items, catalog.families);
    $$('[data-stat]').forEach(el => {
      const v = s[el.dataset.stat];
      if (v != null) el.textContent = v;
    });
  }

  function enrichFavs() {
    let changed = false;
    favs.forEach((e, k) => {
      if (e.kind !== current.key || e.name) return;
      const item = catalog.items.find(i => i.id === e.id);
      if (!item) return;
      favs.set(k, snapshot(item));
      changed = true;
    });
    if (changed) saveFavs();
  }

  function openFromQuery() {
    if (!catalog || (current.kind !== 'art' && current.kind !== 'game')) return;
    const id = new URLSearchParams(location.search).get('id');
    if (!id) return;
    const item = catalog.items.find(i => i.id === id);
    if (item) openItem(item);
  }

  function initCatalog() {
    const host = $('[data-catalog]');
    if (!host || !current.data) return;
    const { items, families } = current.data();
    const familyName = {}, familyAccent = {}, subName = {};
    families.forEach(f => {
      familyName[f.id] = f.name;
      familyAccent[f.id] = f.accent;
      (f.subs || []).forEach(s => { subName[f.id + ':' + s.id] = s.name; });
    });
    const multi = families.length > 1;
    const hasSubs = families.some(f => f.subs && f.subs.length);
    const state = { family: multi ? 'all' : families[0].id, sub: 'all', q: '' };
    const itemById = new Map(items.map(i => [i.id, i]));
    itemByIdGlobal = itemById;
    catalog = { items, families, familyName, subName, state };
    SG.catalogApi = { openItem, step: stepItem };

    // Keep any static intro (banners, starter links) that lives inside the host; only
    // the toolbar and grid are generated, in a dedicated mount appended after it.
    const mount = document.createElement('div');
    host.appendChild(mount);
    mount.innerHTML = `
      <div class="toolbar">
        <div class="filters" data-filters${multi ? '' : ' hidden'}></div>
        <label class="search-wrap"><span>⌕</span><input class="search" type="search" data-search placeholder="${current.search}" aria-label="${current.search}"></label>
      </div>
      ${hasSubs ? '<div class="subfilters" data-subfilters aria-label="细分"></div>' : ''}
      <div class="grid${current.kind === 'link' || current.kind === 'resource' ? ' res-grid' : ''}" id="grid"></div>`;

    const grid = $('#grid', mount);
    const filtersEl = $('[data-filters]', mount);
    const subEl = $('[data-subfilters]', mount);
    const searchEl = $('[data-search]', mount);

    const chip = (value, label, count, accent, attr) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.type = 'button';
      b.dataset[attr] = value;
      b.innerHTML = (accent ? `<i style="background:${accent}"></i>` : '') + `${label} <b>${count}</b>`;
      return b;
    };

    function syncFamilyChips() {
      $$('.chip', filtersEl).forEach(c => c.classList.toggle('active', c.dataset.family === state.family));
    }

    function buildFilters() {
      if (!multi) return;
      filtersEl.innerHTML = '';
      filtersEl.appendChild(chip('all', '全部', items.length, null, 'family'));
      families.forEach(f => {
        const n = items.filter(i => i.family === f.id).length;
        if (n) filtersEl.appendChild(chip(f.id, f.name, n, f.accent || 'var(--ac)', 'family'));
      });
      syncFamilyChips();
      filtersEl.addEventListener('click', e => {
        const b = e.target.closest('.chip');
        if (!b) return;
        state.family = b.dataset.family;
        state.sub = 'all';
        syncFamilyChips();
        buildSubFilters();
        applyFilter();
      });
    }

    function buildSubFilters() {
      if (!subEl) return;
      subEl.innerHTML = '';
      const fam = state.family === 'all' ? null : families.find(f => f.id === state.family);
      if (!fam || !fam.subs || !fam.subs.length) {
        const hint = document.createElement('span');
        hint.className = 'sub-hint';
        hint.textContent = state.q ? '搜索会跨全部细分类型' : '选一个大类，查看按用途细分的站点';
        subEl.appendChild(hint);
        return;
      }
      const inFam = items.filter(i => i.family === fam.id);
      subEl.appendChild(chip('all', '全部细分', inFam.length, null, 'sub'));
      fam.subs.forEach(s => {
        const n = inFam.filter(i => i.sub === s.id).length;
        if (n) subEl.appendChild(chip(s.id, s.name, n, null, 'sub'));
      });
      $$('.chip', subEl).forEach(c => c.classList.toggle('active', c.dataset.sub === state.sub));
    }

    if (subEl) {
      subEl.addEventListener('click', e => {
        const b = e.target.closest('.chip');
        if (!b) return;
        state.sub = b.dataset.sub || 'all';
        $$('.chip', subEl).forEach(x => x.classList.toggle('active', x === b));
        applyFilter();
      });
    }

    searchEl.addEventListener('input', () => {
      const q = searchEl.value.trim().toLowerCase();
      state.q = q;
      if (q) {
        if (multi) { state.family = 'all'; syncFamilyChips(); }
        state.sub = 'all';
      }
      buildSubFilters();
      applyFilter();
    });

    function match(item) {
      if (state.family !== 'all' && item.family !== state.family) return false;
      if (state.sub !== 'all' && item.sub !== state.sub) return false;
      if (!state.q) return true;
      const hay = [
        item.name, item.en, item.blurb, item.pricing, item.lang, item.url,
        ...(item.tags || []),
        familyName[item.family] || '',
        subName[item.family + ':' + item.sub] || ''
      ].join(' ').toLowerCase();
      return hay.includes(state.q);
    }

    function linkCard(item) {
      const link = document.createElement('a');
      link.className = 'card res-card' + (current.cardClass ? ' ' + current.cardClass : '');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.kind = current.key;
      link.dataset.id = item.id;
      link.dataset.family = item.family;
      link.dataset.sub = item.sub || '';
      const subLabel = item.sub ? ` · ${subName[item.family + ':' + item.sub] || item.sub}` : '';
      let hostname = item.url;
      try { hostname = new URL(item.url).hostname.replace(/^www\./, ''); } catch (e) {}
      const priceClass = item.pricing === '免费' ? 'free' : item.pricing === '付费' ? 'paid' : 'mixed';
      link.innerHTML = `
        <div class="res-head" style="--rc:${familyAccent[item.family] || 'var(--ac)'}">
          <span class="res-mark">${item.name.slice(0, 1).toUpperCase()}</span>
          <span class="res-cat">${familyName[item.family] || '资源'}${subLabel}</span>
          <span class="res-arrow">↗</span>
        </div>
        <div class="card-body">
          <h3>${item.name}</h3>
          <span class="res-host">${hostname}</span>
          <p>${item.blurb}</p>
          <div class="tags">
            <span class="price ${priceClass}">${item.pricing}</span>
            <span>${item.lang}</span>
            ${(item.tags || []).slice(0, 2).map(t => `<span>${t}</span>`).join('')}
          </div>
          <p class="res-note">${item.note || ''}</p>
        </div>`;
      return link;
    }

    function artCard(item, i) {
      const card = document.createElement('article');
      card.className = 'card';
      card.tabIndex = 0;
      card.dataset.kind = current.key;
      card.dataset.id = item.id;
      card.dataset.family = item.family;
      const badge = current.kind === 'game'
        ? (item.playable ? '<span class="badge play">可玩</span>' : '<span class="badge">说明</span>')
        : `<span class="badge fam">${familyName[item.family] || ''}</span>`;
      card.innerHTML = `
        <div class="thumb">
          <canvas aria-hidden="true"></canvas>
          <span class="num">${String(i + 1).padStart(2, '0')}</span>
          ${badge}
          <button class="fav" type="button" aria-label="加入短名单" data-fav="${current.key}:${item.id}">☆</button>
        </div>
        <div class="card-body">
          <h3>${item.name}</h3>
          <p>${item.blurb}</p>
          <div class="tags">${(item.tags || []).slice(0, 3).map(t => `<span>${t}</span>`).join('')}</div>
        </div>`;
      $('.fav', card).addEventListener('click', e => { e.stopPropagation(); toggleFav(item); });
      card.addEventListener('click', () => openItem(item));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openItem(item); }
      });
      return card;
    }

    const frag = document.createDocumentFragment();
    items.forEach((item, i) => {
      frag.appendChild(current.kind === 'link' || current.kind === 'resource' ? linkCard(item) : artCard(item, i));
    });
    grid.appendChild(frag);

    function applyFilter() {
      let shown = 0;
      $$('.card', grid).forEach(card => {
        const item = itemById.get(card.dataset.id);
        const on = item ? match(item) : false;
        card.hidden = !on;
        if (on) shown++;
      });
      const countEl = $('[data-count]');
      if (countEl) countEl.textContent = shown === items.length ? `${items.length} ${current.noun}` : `${shown} / ${items.length}`;
      if (sweep) sweep();
      document.dispatchEvent(new CustomEvent('sg:filter', { detail: { shown, total: items.length } }));
    }

    buildFilters();
    buildSubFilters();
    fillStats();
    if (current.kind === 'art' || current.kind === 'game') sweep = setupPainter(grid);
    enrichFavs();
    applyFilter();
    syncFavUI();
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    const MAN = window.SG_MANIFEST || {};
    const stats = {
      styles: MAN.style, styleGroups: MAN.styleGroups, games: MAN.play, playable: MAN.playable,
      design: MAN.design, music: MAN.music, flash: MAN.flash,
      resources: MAN.res2d + MAN.res3d + MAN.restool + MAN.resmarket + MAN.res + MAN.steamdata
    };
    $$('[data-home-stat]').forEach(el => {
      const v = stats[el.dataset.homeStat];
      if (v != null) el.textContent = v;
    });

    const host = $('#home-tabs');
    if (host) {
      const groups = [
        { title: '选型', note: '先看画风，再定玩法', keys: ['style', 'play'] },
        { title: '找参考', note: '看作品，听声音', keys: ['design', 'music'] },
        { title: '素材与工具', note: '按游戏制作环节找', keys: ['res2d', 'res3d', 'restool', 'resmarket', 'res', 'flash'] },
        { title: '数据与指南', note: '看市场，读方法', keys: ['steamdata', 'how'] }
      ];
      host.innerHTML = groups.map(g => `
        <section class="home-group">
          <div class="home-group-head"><h2>${g.title}</h2><span>${g.note}</span></div>
          <div class="home-tabs">
            ${g.keys.map(k => {
              const p = PAGES.find(x => x.key === k);
              if (!p) return '';
              const n = MAN[k];
              const count = p.kind === 'guide' ? '指南' : `${n} ${p.noun}`;
              return `<a class="tab-card" href="${p.file}" style="--rc:${p.accent}">
                <span class="tc-top"><span class="tc-index">${p.index}</span><span class="tc-count">${count}</span></span>
                <h3>${p.label}</h3>
                <p>${p.blurb}</p>
                <span class="tc-arrow">进入 →</span>
              </a>`;
            }).join('')}
          </div>
        </section>`).join('');
    }

    const btn = $('#pitch-btn');
    const hostPitch = $('#pitch');
    if (btn && hostPitch && window.SG && SG.styles && SG.games) {
      btn.addEventListener('click', () => {
        const style = SG.styles[Math.floor(Math.random() * SG.styles.length)];
        const game = SG.games[Math.floor(Math.random() * SG.games.length)];
        const styleAccent = (SG.styleFamilies.find(f => f.id === style.family) || {}).accent || '#ff7a59';
        const gameAccent = (SG.gameFamilies.find(f => f.id === game.family) || {}).accent || '#63e6b0';
        hostPitch.hidden = false;
        hostPitch.innerHTML = `
          <span class="pitch-k">随机一组</span>
          <a class="pitch-item" href="style.html?id=${encodeURIComponent(style.id)}" style="--pc:${styleAccent}">
            <i></i><b>${style.name}</b><em>${(style.tags || []).join(' · ')}</em>
          </a>
          <span class="pitch-x">×</span>
          <a class="pitch-item" href="play.html?id=${encodeURIComponent(game.id)}" style="--pc:${gameAccent}">
            <i></i><b>${game.name}</b><em>${(game.tags || []).join(' · ')}</em>
          </a>
          <span class="pitch-hint">点任一侧看细节</span>`;
      });
    }
  }

  /* ---------------- init ---------------- */
  bindChrome();
  bindOverlays();
  loadFavs();
  if (current.key === 'home') {
    renderHome();
  } else if (current.kind !== 'guide') {
    initCatalog();
  }
  syncFavUI();
  openFromQuery();
})();
