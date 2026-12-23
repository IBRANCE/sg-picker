/* Gameplay catalog: 59 mechanics, 8 of them playable in place, the rest as one-screen briefs. */
(function () {
  const SG = window.SG;
  const { clamp, roundRect, circle, text, rng, P } = SG;
  const W = 480, H = 300;

  SG.gameFamilies = [
    { id: 'action', name: '动作 / 街机', accent: '#ff7a59', note: '反应、时机、手速。' },
    { id: 'puzzle', name: '解谜 / 益智', accent: '#6fd3ff', note: '规则、推理、顿悟。' },
    { id: 'strategy', name: '策略 / 对战', accent: '#f6c86a', note: '资源、克制、决策。' },
    { id: 'sim', name: '模拟 / 经营', accent: '#63e6b0', note: '积累、布局、成长。' },
    { id: 'idle', name: '放置 / 数值', accent: '#b79bff', note: '离线、复利、收集。' },
    { id: 'casual', name: '休闲 / 超休闲', accent: '#ff8fb1', note: '一眼懂、单手、短局。' },
    { id: 'story', name: '叙事 / 社交', accent: '#9fb6ff', note: '选择、关系、表达。' },
    { id: 'sport', name: '体育 / 竞速', accent: '#c9f26b', note: '物理、节奏、对抗。' }
  ];

  const famColor = {};
  SG.gameFamilies.forEach(f => { famColor[f.id] = f.accent; });

  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  /* One-screen schematic for text-only mechanics. */
  function schematic(ctx, item) {
    const accent = famColor[item.family] || '#f6c86a';
    const r = rng(hash(item.id));
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d121a'); g.addColorStop(1, '#070a0f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // dot grid
    ctx.fillStyle = 'rgba(255,255,255,.045)';
    for (let y = 18; y < H; y += 18) for (let x = 18; x < W; x += 18) ctx.fillRect(x, y, 1, 1);
    // family accent line
    ctx.fillStyle = accent; ctx.fillRect(0, 0, 3, H);
    ctx.globalAlpha = .12; ctx.fillRect(0, 0, W, 3); ctx.globalAlpha = 1;

    const pad = 26;
    const bx = pad, by = 34, bw = W - pad * 2, bh = H - 104;
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    roundRect(ctx, bx, by, bw, bh, 10); ctx.stroke();

    if (item.family === 'action') {
      // side-scroller strip
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx + 10, by + bh - 34); ctx.lineTo(bx + bw - 10, by + bh - 34); ctx.stroke();
      const px = bx + bw * .26;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(px, by + bh - 58); ctx.lineTo(px - 10, by + bh - 38); ctx.lineTo(px + 10, by + bh - 38); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const x = bx + bw * (.42 + i * .1), h = 10 + r() * 26;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : accent;
        ctx.globalAlpha = i % 2 ? 1 : .55;
        ctx.fillRect(x, by + bh - 34 - h, 8, h);
      }
      ctx.globalAlpha = 1;
      // projectile dots
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 26 + i * 18, by + bh - 68 + (i % 2) * 10, 3, 3);
    } else if (item.family === 'puzzle') {
      // tile grid with a match
      const cols = 5, rows = 4, ts = 34;
      const ox = W / 2 - cols * ts / 2, oy = by + 14;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const on = (x === 1 && y === 1) || (x === 2 && y === 1) || (x === 3 && y === 1);
        ctx.fillStyle = on ? accent : 'rgba(255,255,255,.10)';
        ctx.globalAlpha = on ? .85 : 1;
        roundRect(ctx, ox + x * (ts + 4), oy + y * (ts + 4), ts, ts, 6); ctx.fill();
        if (on) {
          ctx.globalAlpha = .25; ctx.fillStyle = '#fff';
          roundRect(ctx, ox + x * (ts + 4) + 5, oy + y * (ts + 4) + 5, ts - 10, 10, 5); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    } else if (item.family === 'strategy') {
      // lane map
      const cols = 6, rows = 3, cw = (bw - 20) / cols, rh = bh / rows;
      ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1;
      for (let y = 0; y <= rows; y++) { ctx.beginPath(); ctx.moveTo(bx + 10, by + y * rh); ctx.lineTo(bx + bw - 10, by + y * rh); ctx.stroke(); }
      for (let x = 0; x <= cols; x++) { ctx.beginPath(); ctx.moveTo(bx + 10 + x * cw, by); ctx.lineTo(bx + 10 + x * cw, by + bh); ctx.stroke(); }
      for (let i = 0; i < 7; i++) {
        const x = bx + 10 + (i % cols) * cw + cw / 2, y = by + (i % rows) * rh + rh / 2;
        ctx.fillStyle = i % 3 === 0 ? accent : 'rgba(255,255,255,.35)';
        circle(ctx, x, y, i % 3 === 0 ? 7 : 4); ctx.fill();
      }
      // connection
      ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.globalAlpha = .65;
      ctx.beginPath(); ctx.moveTo(bx + 10 + cw / 2, by + rh / 2); ctx.lineTo(bx + 10 + cw * 2.5, by + rh / 2); ctx.lineTo(bx + 10 + cw * 2.5, by + rh * 2.5); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (item.family === 'sim') {
      // isometric plots
      const tw = 46, th = 23;
      for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 4; gx++) {
        const x = W / 2 + (gx - gy) * tw / 2 - 20;
        const y = by + 30 + (gx + gy) * th / 2;
        ctx.fillStyle = (gx + gy) % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.16)';
        ctx.strokeStyle = accent; ctx.globalAlpha = .35;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tw / 2, y + th / 2); ctx.lineTo(x, y + th); ctx.lineTo(x - tw / 2, y + th / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = accent;
      ctx.fillRect(W / 2 + 20, by + 58, 14, 22);
      ctx.beginPath(); ctx.moveTo(W / 2 + 15, by + 58); ctx.lineTo(W / 2 + 27, by + 46); ctx.lineTo(W / 2 + 39, by + 58); ctx.closePath(); ctx.fill();
    } else if (item.family === 'idle') {
      // rising bars + coin
      for (let i = 0; i < 7; i++) {
        const h = 12 + Math.pow(i / 7, 1.7) * (bh - 50);
        ctx.fillStyle = accent; ctx.globalAlpha = .20 + i * .09;
        ctx.fillRect(bx + 20 + i * 34, by + bh - 18 - h, 20, h);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f6c86a'; circle(ctx, bx + bw - 30, by + 26, 12); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      text(ctx, '$', bx + bw - 30, by + 27, { size: 13, weight: 700, align: 'center', color: '#1a1208' });
    } else if (item.family === 'casual') {
      // stacked rings / fruit
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? accent : 'rgba(255,255,255,.16)';
        ctx.globalAlpha = .75 - i * .1;
        circle(ctx, W / 2, by + bh - 26 - i * 26, 34 - i * 4); ctx.fill();
      }
      ctx.globalAlpha = 1;
      circle(ctx, W / 2 + 54, by + bh - 58, 10); ctx.fillStyle = accent; ctx.fill();
    } else if (item.family === 'story') {
      // dialogue boxes
      for (let i = 0; i < 3; i++) {
        const y = by + 18 + i * 52;
        ctx.fillStyle = i === 1 ? 'rgba(159,182,255,.16)' : 'rgba(255,255,255,.06)';
        roundRect(ctx, bx + 16, y, bw - 32, 38, 8); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.stroke();
        ctx.fillStyle = i === 1 ? accent : 'rgba(255,255,255,.25)';
        roundRect(ctx, bx + 26, y + 12, 54 + i * 26, 5, 3); ctx.fill();
        roundRect(ctx, bx + 26, y + 22, 90 + i * 14, 4, 2); ctx.fill();
        if (i === 1) {
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.moveTo(bx + bw - 44, y + 12); ctx.lineTo(bx + bw - 26, y + 19); ctx.lineTo(bx + bw - 44, y + 26); ctx.closePath(); ctx.fill();
        }
      }
    } else if (item.family === 'sport') {
      // track with checkpoints
      ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.globalAlpha = .65;
      ctx.beginPath(); ctx.moveTo(bx + 20, by + bh - 30);
      ctx.bezierCurveTo(bx + 90, by + 20, bx + 180, by + bh - 20, bx + bw - 20, by + 40); ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const t = i / 4;
        const x = bx + 20 + t * (bw - 40), y = by + bh - 30 - t * (bh - 70);
        ctx.fillStyle = i === 3 ? '#fff' : 'rgba(255,255,255,.4)';
        circle(ctx, x, y, i === 3 ? 5 : 3); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 5; i++) ctx.fillRect(bx + 30 + i * 14, by + bh - 34, 6, 2);
    }

    // loop arc
    const ly = H - 48;
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(30, ly); ctx.lineTo(W - 30, ly); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const x = 60 + i * 150;
      ctx.fillStyle = i === 0 ? accent : 'rgba(255,255,255,.25)';
      circle(ctx, x, ly, 4); ctx.fill();
      ctx.fillStyle = i === 0 ? accent : 'rgba(255,255,255,.35)';
      text(ctx, item.loop[i] || '', x + 12, ly + 1, { size: 10, color: i === 0 ? accent : 'rgba(255,255,255,.40)' });
      if (i < 2) {
        ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x + 58, ly); ctx.lineTo(x + 88, ly); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 88, ly); ctx.lineTo(x + 82, ly - 3); ctx.moveTo(x + 88, ly); ctx.lineTo(x + 82, ly + 3); ctx.stroke();
      }
    }
    text(ctx, item.en || '', 24, 20, { size: 8.5, mono: true, color: 'rgba(255,255,255,.28)', spacing: 1.6 });
    text(ctx, 'TEXT', W - 24, 20, { size: 8.5, mono: true, color: 'rgba(255,255,255,.22)', align: 'right', spacing: 1.6 });
  }

  const ADD = [];
  const add = (o) => {
    o.playable = !!o.mount;
    o.poster = o.poster || ((ctx) => schematic(ctx, o));
    ADD.push(o);
  };

  /* ---------------- action ---------------- */
  add({
    id: 'runner', name: '跑酷', en: 'ENDLESS RUNNER', family: 'action',
    blurb: '自动向前，点按跳跃或滑铲，躲开不断加速的障碍。',
    tags: ['单指', '30–120 秒', '高分'],
    loop: ['点按跳跃', '躲障碍', '加速提分'],
    duration: '30–120 秒，撞到即结束',
    input: '单指点击 / 长按滑铲',
    hook: 'Feed 里三个障碍就要让玩家看懂；详情页加道具、角色和每日赛道。',
    refs: ['Subway Surfers', 'Temple Run'],
    variants: ['三线换道', '钩索摆荡', '地形破坏'],
    note: '跑酷的爽点是<b>速度曲线</b>：前 15 秒慢，之后每 10 秒加一点。别一开始就满速，玩家来不及建立节奏。'
  });
  add({
    id: 'twin', name: '双摇杆射击', en: 'TWIN-STICK', family: 'action',
    blurb: '左摇杆移动，右摇杆瞄准，边跑边打，靠走位活下来。',
    tags: ['双指', '5–10 分钟', '动作'],
    loop: ['移动走位', '瞄准射击', '清房升级'],
    duration: '5–10 分钟一局',
    input: '双虚拟摇杆 / 自动瞄准',
    hook: 'Feed 只放自动瞄准版；详情页再解锁手动瞄准和武器组合。',
    refs: ['Enter the Gungeon', 'Archero'],
    variants: ['自动瞄准', '单摇杆 + 技能', '弹幕回血'],
    note: '手机上的双摇杆容易被手指挡住，<b>自动瞄准 + 单摇杆</b>通常比硬上双摇杆更好活。'
  });
  add({
    id: 'beatemup', name: '清版格斗', en: 'BEAT \u2019EM UP', family: 'action',
    blurb: '横向推进，成群的敌人围上来，用轻重攻击和位移打出一条路。',
    tags: ['横版', '10–20 分钟', '合作'],
    loop: ['推进', '聚怪连段', 'Boss 结算'],
    duration: '10–20 分钟一关',
    input: '虚拟按键 + 方向',
    hook: 'Feed 切一个“一拳打飞一排”的瞬间；详情页做完整关卡和三段连招。',
    refs: ['Streets of Rage 4', '三国战纪'],
    variants: ['双人合作', ' roguelike 房间', '武器掉落'],
    note: '清版的核心是<b>聚怪</b>：让敌人从两侧包过来，玩家才有“被围住再打出去”的爽感。'
  });
  add({
    id: 'fighter', name: '格斗对战', en: 'FIGHTING', family: 'action',
    blurb: '一对一，读招、拆招、抓破绽。血条和气条就是全部叙事。',
    tags: ['1v1', '60–99 秒', '竞技'],
    loop: ['试探', '确认连段', '读对手'],
    duration: '60–99 秒一局',
    input: '虚拟摇杆 + 三键',
    hook: 'Feed 放“残血反杀”的 3 秒；详情页做完整出招表和训练模式。',
    refs: ['Street Fighter', '拳皇'],
    variants: ['简化三键', '自动连段', '卡牌指令'],
    note: '手机格斗必须<b>砍指令复杂度</b>：把波动、升龙改成按钮 + 方向，否则新手第一局就流失。'
  });
  add({
    id: 'stealth', name: '潜行', en: 'STEALTH', family: 'action',
    blurb: '不正面打，观察巡逻路线，利用阴影和声音，从缝隙里穿过去。',
    tags: ['策略', '5–15 分钟', '悬疑'],
    loop: ['观察巡逻', '制造声响', '绕后通过'],
    duration: '5–15 分钟一关',
    input: '点地面移动 / 拖视野',
    hook: 'Feed 展示“差点被发现”的一次擦身；详情页加多条路线和警报。',
    refs: ['Metal Gear Solid', 'Party Hard'],
    variants: ['回合制潜行', '光影解谜', '伪装'],
    note: '潜行的紧张来自<b>信息差</b>：玩家看得到守卫的视野，守卫看不到玩家。视野锥一定要画清楚。'
  });

  /* ---------------- puzzle ---------------- */
  add({
    id: 'sokoban', name: '推箱子', en: 'SOKOBAN', family: 'puzzle',
    blurb: '只能推不能拉，把箱子推到目标点。一步错，可能要重来。',
    tags: ['回合制', '3–10 分钟', '解谜'],
    loop: ['观察地形', '规划路线', '一次推对'],
    duration: '3–10 分钟一关',
    input: '滑动 / 点方向',
    hook: 'Feed 放一个“差一步”的箱子；详情页做 30 关和撤销。',
    refs: ['Sokoban', 'Baba Is You'],
    variants: ['多箱子', '传送门', '重力翻转'],
    note: '推箱子的难度来自<b>不可逆</b>：箱子推进角就死。给撤销，但别给无限重来，否则解谜感消失。'
  });
  add({
    id: 'spot', name: '找不同', en: 'SPOT THE DIFFERENCE', family: 'puzzle',
    blurb: '两张图并排，找出细微差异。眼力、耐心、一点点运气。',
    tags: ['观察', '2–5 分钟', '休闲'],
    loop: ['扫视', '点差异', '限时通关'],
    duration: '2–5 分钟一关',
    input: '单指点击',
    hook: 'Feed 放一张“3 秒内找出 1 处”的图；详情页做主题关卡和提示。',
    refs: ['Hidden Folks', '找不同'],
    variants: ['动态差异', '旋转对照', '多人抢答'],
    note: '找不同的关键是<b>差异的层级</b>：先给大的，再给颜色，最后给 1px 的。别一上来就 1px。'
  });
  add({
    id: 'mechanism', name: '机关解谜', en: 'MECHANISM PUZZLE', family: 'puzzle',
    blurb: '转阀门、拉抽屉、对齿轮。没有提示，靠观察和试。',
    tags: ['点击', '10–20 分钟', '氛围'],
    loop: ['观察', '操作机关', '打开下一层'],
    duration: '10–20 分钟一章',
    input: '点按 / 拖拽 / 双指缩放',
    hook: 'Feed 放一个“打开盒子”的 5 秒；详情页做完整房间和隐藏结局。',
    refs: ['The Room', '迷室'],
    variants: ['物理机关', '光影机关', '多结局'],
    note: '机关解谜的反馈必须<b>即时且可听</b>：每转一格都有咔哒声，玩家才知道自己对了。'
  });
  add({
    id: 'connect', name: '连线消除', en: 'CONNECT / LINK', family: 'puzzle',
    blurb: '把同色点连成线，线不能交叉。一次画完，整片消除。',
    tags: ['单指', '1–3 分钟', '休闲'],
    loop: ['找同色', '画线', '连锁消除'],
    duration: '1–3 分钟一关',
    input: '单指拖动',
    hook: 'Feed 放一条长线一次消屏；详情页加限步和目标。',
    refs: ['Two Dots', 'Dots'],
    variants: ['数字连线', '路径限长', '颜色混合'],
    note: '连线的爽点是<b>长度</b>：线越长，消除越大，音调越高。让玩家一眼看到“还能再连一格”。'
  });
  add({
    id: 'logic', name: '逻辑网格', en: 'LOGIC GRID', family: 'puzzle',
    blurb: '数独、数织、黑白格。规则极简，推理链可以很长。',
    tags: ['烧脑', '5–20 分钟', '无时限'],
    loop: ['读规则', '填格子', '验证唯一解'],
    duration: '5–20 分钟一题',
    input: '点选 / 数字键盘',
    hook: 'Feed 放一个 4×4 的迷你题；详情页做每日一题和难度曲线。',
    refs: ['Sudoku', 'Nonogram'],
    variants: ['数织', '星河', '合作解题'],
    note: '逻辑题必须<b>保证唯一解</b>：多解会让玩家怀疑自己。生成器要跑求解器验证，不能只随机填。'
  });
  add({
    id: 'jigsaw', name: '拼图', en: 'JIGSAW', family: 'puzzle',
    blurb: '打散的碎片拖回原位。图像本身就是奖励。',
    tags: ['拖拽', '5–15 分钟', '治愈'],
    loop: ['看原图', '拖碎片', '拼完整图'],
    duration: '5–15 分钟一幅',
    input: '拖拽 / 双指缩放',
    hook: 'Feed 放 9 块迷你拼图；详情页做 100 块和自定义图片。',
    refs: ['Jigsaw Puzzle', '拼图'],
    variants: ['旋转碎片', '异形拼图', '多人合作'],
    note: '拼图的难度要<b>可调</b>：块数、旋转、提示。手机屏幕小，碎片边缘要留足够的抓取区。'
  });

  /* ---------------- strategy ---------------- */
  add({
    id: 'tactics', name: '战棋', en: 'TACTICS', family: 'strategy',
    blurb: '格子地图、回合制、职业克制。一步走错，整局翻盘。',
    tags: ['回合制', '10–30 分钟', '策略'],
    loop: ['布阵', '移动攻击', '结算成长'],
    duration: '10–30 分钟一关',
    input: '点格子 / 拖单位',
    hook: 'Feed 放一次“一击必杀”的走位；详情页做完整战役和转职。',
    refs: ['Into the Breach', '火焰纹章'],
    variants: ['小棋盘', '时间回溯', '卡牌技能'],
    note: '战棋的爽点是<b>预判</b>：攻击前显示伤害和反击，玩家才敢做决策。隐藏数值只会让人读攻略。'
  });
  add({
    id: 'autochess', name: '自走棋', en: 'AUTO BATTLE', family: 'strategy',
    blurb: '买单位、凑羁绊、摆阵型，然后看它们自动打。',
    tags: ['放置战斗', '10–20 分钟', '策略'],
    loop: ['买单位', '凑羁绊', '看战斗'],
    duration: '10–20 分钟一局',
    input: '拖拽 / 点购买',
    hook: 'Feed 放一次“三星翻盘”；详情页做完整棋子池和装备。',
    refs: ['Auto Chess', 'TFT'],
    variants: ['6 人小局', '单羁绊', 'PVE 波次'],
    note: '自走棋的门槛在<b>信息量</b>：羁绊、棋子、经济三套系统。手机版先砍到 12 个棋子、4 个羁绊。'
  });
  add({
    id: 'deck', name: '卡牌构筑', en: 'DECKBUILDER', family: 'strategy',
    blurb: '每打赢一场，从三张牌里选一张。牌组越打越强，也越难抽到关键牌。',
    tags: ['回合制', '15–40 分钟', 'Roguelike'],
    loop: ['打牌', '选新牌', '构筑 combo'],
    duration: '15–40 分钟一局',
    input: '点牌 / 拖目标',
    hook: 'Feed 放一次“无限连击”；详情页做完整爬塔和遗物。',
    refs: ['Slay the Spire', '杀戮尖塔'],
    variants: ['单职业', '每日种子', 'PvP 构筑'],
    note: '卡牌构筑的核心是<b>取舍</b>：每选一张牌都在放弃另一张。别让所有牌都“有用”，要有明显的废牌。'
  });
  add({
    id: 'rts', name: '即时战略', en: 'RTS', family: 'strategy',
    blurb: '采资源、造兵、侦察、开团。手速和信息同时被考验。',
    tags: ['多人', '15–40 分钟', '硬核'],
    loop: ['采矿', '造兵', '开团'],
    duration: '15–40 分钟一局',
    input: '点选 / 框选 / 快捷键',
    hook: 'Feed 放一次“大军压境”；详情页做简化基地和 1v1。',
    refs: ['StarCraft', '帝国时代'],
    variants: ['单基地', '自动生产', '塔防混合'],
    note: '手机 RTS 几乎必须<b>砍微操</b>：自动生产、自动寻路、编队简化。保留的是侦察和兵力分配。'
  });
  add({
    id: 'moba', name: 'MOBA', en: 'MOBA', family: 'strategy',
    blurb: '三条线、野区、推塔。五个人共享一张地图和一套经济。',
    tags: ['5v5', '15–25 分钟', '竞技'],
    loop: ['对线', '游走', '推塔'],
    duration: '15–25 分钟一局',
    input: '虚拟摇杆 + 技能',
    hook: 'Feed 放一次“丝血反杀”；详情页做 3v3 简化地图。',
    refs: ['王者荣耀', 'League of Legends'],
    variants: ['3v3', '单线', '自动普攻'],
    note: 'MOBA 的门槛是<b>知识</b>而不是操作：英雄、装备、线权。手机版要用推荐出装和自动加点降低门槛。'
  });
  add({
    id: 'br', name: '大逃杀', en: 'BATTLE ROYALE', family: 'strategy',
    blurb: '跳伞、搜物资、缩圈、活到最后。每一局都是新的路线。',
    tags: ['多人', '15–20 分钟', '射击'],
    loop: ['落点', '搜物资', '缩圈决战'],
    duration: '15–20 分钟一局',
    input: '双摇杆 / 自动射击',
    hook: 'Feed 放一次“决赛圈 1v1”；详情页做 20 人小图和自动拾取。',
    refs: ['PUBG', 'Fortnite'],
    variants: ['20 人小图', '单武器', '缩圈加速'],
    note: '大逃杀的爽点是<b>故事线</b>：落点、遭遇、缩圈，每局不同。小地图要保证 3 分钟内能打起来。'
  });
  add({
    id: 'tower', name: '塔防', en: 'TOWER DEFENSE', family: 'strategy',
    blurb: '沿路放塔，拦住一波波敌人。位置、塔型、升级顺序都是决策。',
    tags: ['策略', '5–15 分钟', '关卡'],
    loop: ['看图选点', '建塔升级', '挡住波次'],
    duration: '5–15 分钟一关',
    input: '点选 / 拖拽',
    hook: 'Feed 放一次“最后一波漏了一只”；详情页做多路线和塔型组合。',
    refs: ['Kingdom Rush', 'Bloons TD'],
    variants: ['单路线', '塔合成', '英雄单位'],
    note: '塔防的难度曲线靠<b>波次预算</b>：每一波都要让玩家刚好差一点，才会去研究塔位。数值全公开。'
  });
  add({
    id: 'fourx', name: '4X / 文明', en: '4X', family: 'strategy',
    blurb: '探索、扩张、开发、消灭。一局能打一下午。',
    tags: ['回合制', '1–4 小时', '深度'],
    loop: ['探索', '建城', '外交或战争'],
    duration: '1–4 小时一局',
    input: '点选 / 地图拖拽',
    hook: 'Feed 不适合直接放；详情页做 30 分钟微型文明。',
    refs: ['Civilization', '文明'],
    variants: ['微型地图', '单城邦', '回合限制'],
    note: '4X 的手机化关键是<b>缩短单局</b>：30 分钟一局、3 个时代、每个时代 3 个决策。否则留存撑不住。'
  });

  /* ---------------- sim ---------------- */
  add({
    id: 'farm', name: '农场模拟', en: 'FARM SIM', family: 'sim',
    blurb: '种、浇、收、卖。用季节和作物表把一天的节奏排满。',
    tags: ['养成', '长线', '治愈'],
    loop: ['播种', '照料', '收获出售'],
    duration: '长线，每天 5–15 分钟',
    input: '点地块 / 拖工具',
    hook: 'Feed 放一次“一夜长大”的收获；详情页做完整农场和季节。',
    refs: ['Stardew Valley', '牧场物语'],
    variants: ['阳台农场', '自动化灌溉', '订单制'],
    note: '农场的留存靠<b>每日钩子</b>：今天有作物熟、有 NPC 来、有集市。上线 30 秒内必须有事做。'
  });
  add({
    id: 'restaurant', name: '餐厅经营', en: 'RESTAURANT', family: 'sim',
    blurb: '点单、做菜、上菜、收钱。客人越多，手越忙。',
    tags: ['时间管理', '3–8 分钟', '经营'],
    loop: ['接单', '做菜', '上菜收钱'],
    duration: '3–8 分钟一天',
    input: '点按 / 拖拽',
    hook: 'Feed 放一次“三桌同时催单”；详情页做菜单升级和装修。',
    refs: ['Cooking Fever', 'Overcooked'],
    variants: ['单人快餐', '合作厨房', '限时赛事'],
    note: '餐厅经营的爽点是<b>忙而不乱</b>：订单要有优先级，动线要短。别让玩家在屏幕上来回跑。'
  });
  add({
    id: 'city', name: '城市建造', en: 'CITY BUILDER', family: 'sim',
    blurb: '划区、修路、供电水。城市会自己长，也会自己堵。',
    tags: ['建造', '长线', '策略'],
    loop: ['划区', '修基建', '解决拥堵'],
    duration: '长线，每次 10–30 分钟',
    input: '拖拽 / 点选',
    hook: 'Feed 放一次“从空地到夜景”；详情页做小地块和需求条。',
    refs: ['SimCity', '城市天际线'],
    variants: ['小岛', '交通优先', '灾害事件'],
    note: '城市建造的反馈要<b>可见</b>：人口、车流、灯光。数值藏在后台，玩家看的是城市在动。'
  });
  add({
    id: 'decor', name: '装修布置', en: 'DECOR / UNPACK', family: 'sim',
    blurb: '摆家具、调颜色、对齐边角。没有输赢，只有“顺眼”。',
    tags: ['创造', '10–30 分钟', '治愈'],
    loop: ['选家具', '摆放', '拍照分享'],
    duration: '10–30 分钟一间',
    input: '拖拽 / 双指旋转',
    hook: 'Feed 放一个“前后对比”；详情页做完整户型和分享。',
    refs: ['房产达人', 'Unpacking'],
    variants: ['小房间', '主题挑战', '好友参观'],
    note: '装修的核心是<b>零压力</b>：没有失败、没有计时。要让玩家随时能撤销和重来。'
  });
  add({
    id: 'fishing', name: '钓鱼', en: 'FISHING', family: 'sim',
    blurb: '抛竿、等咬钩、拉线博弈。节奏慢，但每一次都可能有惊喜。',
    tags: ['时机', '1–3 分钟', '收集'],
    loop: ['抛竿', '等咬钩', '拉线'],
    duration: '1–3 分钟一条',
    input: '长按 / 松手 / 拖拽',
    hook: 'Feed 放一次“巨物上钩”；详情页做鱼图鉴和钓点。',
    refs: ['Ridiculous Fishing', '钓鱼大亨'],
    variants: ['冰钓', '深海', '图鉴收集'],
    note: '钓鱼的爽点是<b>未知</b>：咬钩前不知道大小。用震动和音效制造“这一杆不一样”的预感。'
  });
  add({
    id: 'pet', name: '宠物养成', en: 'PET CARE', family: 'sim',
    blurb: '喂食、清洁、玩耍、睡觉。它会记得你，也会闹脾气。',
    tags: ['陪伴', '长线', '治愈'],
    loop: ['照料', '互动', '解锁新动作'],
    duration: '长线，每天 3–10 分钟',
    input: '点按 / 拖拽 / 语音',
    hook: 'Feed 放一次“它跑过来蹭你”；详情页做完整房间和成长。',
    refs: ['旅行青蛙', 'Tamagotchi'],
    variants: ['桌面宠物', '多宠物', '离家出走'],
    note: '宠物养成的核心是<b>被需要</b>：它主动找你，而不是你打开菜单喂它。推送要像它发的，不像系统。'
  });
  add({
    id: 'factory', name: '自动化工厂', en: 'AUTOMATION', family: 'sim',
    blurb: '传送带、机械臂、配方。先搭一条线，再让它自己跑。',
    tags: ['建造', '长线', '硬核'],
    loop: ['搭产线', '调配方', '扩大规模'],
    duration: '长线，每次 20–60 分钟',
    input: '拖拽 / 点选 / 旋转',
    hook: 'Feed 放一条“自己跑起来”的产线；详情页做 20×20 小岛。',
    refs: ['Factorio', 'Shapez'],
    variants: ['小岛', '无敌人', '蓝图分享'],
    note: '自动化的爽点是<b>第一次自洽</b>：原料进、产品出、不用管。先给一个小目标，别一上来就 40 种配方。'
  });
  add({
    id: 'dressup', name: '换装', en: 'DRESS UP', family: 'sim',
    blurb: '衣服、发型、配饰、妆容。搭配本身就是玩法。',
    tags: ['创造', '5–15 分钟', '女性向'],
    loop: ['选衣服', '搭配', '评分分享'],
    duration: '5–15 分钟一套',
    input: '点选 / 拖拽',
    hook: 'Feed 放一次“换装前后”；详情页做主题赛和衣橱。',
    refs: ['暖暖', 'Love Nikki'],
    variants: ['主题赛', '剧情换装', '染色'],
    note: '换装的门槛是<b>审美自信</b>：给推荐搭配和评分，但别否定玩家。分享图比分数更重要。'
  });

  /* ---------------- idle ---------------- */
  add({
    id: 'afk', name: '放置挂机', en: 'IDLE / AFK', family: 'idle',
    blurb: '离线也在打，上线收资源、升队伍、推下一关。',
    tags: ['长线', '低操作', '数值'],
    loop: ['离线积累', '上线升级', '推关'],
    duration: '长线，每天 5–15 分钟',
    input: '点按 / 自动战斗',
    hook: 'Feed 放一次“离线 8 小时收益”；详情页做队伍和关卡。',
    refs: ['AFK Arena', '放置奇兵'],
    variants: ['单队', '多队', '转生'],
    note: '放置的核心是<b>回来有惊喜</b>：离线收益要肉眼可见地大。上限别卡太死，否则玩家不想回来。'
  });
  add({
    id: 'mergeup', name: '合成升级', en: 'MERGE', family: 'idle',
    blurb: '两个一级合成二级，两个二级合成三级。空间有限，决策无限。',
    tags: ['合成', '5–15 分钟', '休闲'],
    loop: ['买低级', '合并', '腾格子'],
    duration: '5–15 分钟一次',
    input: '拖拽 / 点按',
    hook: 'Feed 放一次“连锁合成”；详情页做订单和限定产物。',
    refs: ['Merge Mansion', '合成'],
    variants: ['合成 + 装修', '合成 + 战斗', '限时合成'],
    note: '合成的爽点是<b>空间压力</b>：格子越满，越要决定合谁。别给无限格子，否则没有取舍。'
  });
  add({
    id: 'gacha', name: '抽卡', en: 'GACHA', family: 'idle',
    blurb: '花资源抽角色，稀有度、保底、十连。抽卡本身就是玩法。',
    tags: ['收集', '1–2 分钟', '数值'],
    loop: ['攒资源', '抽卡', '养成'],
    duration: '1–2 分钟一次',
    input: '点按 / 拖拽',
    hook: 'Feed 放一次“金光一闪”；详情页做完整卡池和保底。',
    refs: ['原神', '抽卡模拟'],
    variants: ['十连', '保底', '碎片合成'],
    note: '抽卡的情绪曲线要<b>可预期</b>：保底、概率公示、动画节奏。别用假概率骗留存，会反噬。'
  });
  add({
    id: 'wheel', name: '转盘 / 摇奖', en: 'SPIN WHEEL', family: 'idle',
    blurb: '转一下，停在哪儿拿哪儿。期待感来自减速的那两秒。',
    tags: ['随机', '10–30 秒', '休闲'],
    loop: ['攒次数', '转动', '领取奖励'],
    duration: '10–30 秒一次',
    input: '点按 / 滑动',
    hook: 'Feed 放一次“差一格中大奖”；详情页做每日转盘和任务。',
    refs: ['幸运轮盘', ' casino'],
    variants: ['每日免费', '看广告加转', '多倍区'],
    note: '转盘的关键是<b>减速曲线</b>：最后两秒要慢，让玩家盯着看。停的位置要视觉上明确。'
  });
  add({
    id: 'offline', name: '离线收益', en: 'OFFLINE EARNINGS', family: 'idle',
    blurb: '关掉游戏也在涨。回来领一笔，决定投到哪条线。',
    tags: ['长线', '数值', '放置'],
    loop: ['离线', '上线领取', '再投资'],
    duration: '长线，每天 1–5 分钟',
    input: '点按',
    hook: 'Feed 放一次“离线 12 小时”的结算；详情页做多线投资。',
    refs: ['AdVenture Capitalist', '放置'],
    variants: ['多产业', '离线事件', '好友加成'],
    note: '离线收益要<b>封顶但可提升</b>：上限让玩家想回来，升级上限让玩家有目标。'
  });

  /* ---------------- casual ---------------- */
  add({
    id: 'snake', name: '贪吃蛇', en: 'SNAKE', family: 'casual',
    blurb: '吃食物变长，撞墙或撞自己就结束。越长越难。',
    tags: ['单指', '30–90 秒', '街机'],
    loop: ['转向', '吃食物', '避免撞自己'],
    duration: '30–90 秒',
    input: '滑动 / 方向键',
    hook: 'Feed 放一次“差一点撞到自己”；详情页做加速和多人。',
    refs: ['Snake', 'slither.io'],
    variants: ['多人', '加速', '穿墙'],
    note: '贪吃蛇的难度曲线靠<b>长度</b>：身体越长，可走的路越少。别加太多障碍，身体本身就是障碍。'
  });
  add({
    id: 'tetris', name: '俄罗斯方块', en: 'TETRIS', family: 'casual',
    blurb: '落块、消行、加速。规则四十年没变，依然成立。',
    tags: ['街机', '3–10 分钟', '高分'],
    loop: ['旋转', '摆放', '消行'],
    duration: '3–10 分钟',
    input: '滑动 / 点按旋转',
    hook: 'Feed 放一次“四行消除”；详情页做马拉松和每日挑战。',
    refs: ['Tetris', '俄罗斯方块'],
    variants: ['攻击对战', '限时', '特殊块'],
    note: '俄罗斯方块的手机操作要<b>大按钮</b>：旋转和硬降分开，别用滑动手势同时承担两个动作。'
  });
  add({
    id: 'pinball', name: '弹球', en: 'PINBALL / PEGGLE', family: 'casual',
    blurb: '发射、反弹、撞目标。物理本身就是随机的乐趣。',
    tags: ['物理', '1–3 分钟', '休闲'],
    loop: ['瞄准发射', '反弹', '清目标'],
    duration: '1–3 分钟一局',
    input: '点按 / 拖拽',
    hook: 'Feed 放一次“一球清屏”；详情页做多球和机关。',
    refs: ['Peggle', 'Pinball'],
    variants: ['弹珠台', '消除弹球', '多球'],
    note: '弹球的爽点是<b>连锁</b>：一个球撞出一串。给连击数字和音调上升，比加特效更有效。'
  });
  add({
    id: 'hop', name: '跳一跳', en: 'HOLD & HOP', family: 'casual',
    blurb: '按住蓄力，松手跳到下一个方块。落点越准，分越高。',
    tags: ['单指', '20–60 秒', '高分'],
    loop: ['蓄力', '松手', '落点判定'],
    duration: '20–60 秒',
    input: '长按 / 松手',
    hook: 'Feed 放一次“正中中心”；详情页做连续方块和皮肤。',
    refs: ['跳一跳', 'Jump'],
    variants: ['移动方块', '弹性方块', '双人'],
    note: '蓄力类玩法的反馈要<b>线性可读</b>：蓄力条和跳跃距离必须一一对应，玩家才会觉得自己在控制。'
  });
  add({
    id: 'fruit', name: '合成大西瓜', en: 'DROP MERGE', family: 'casual',
    blurb: '丢水果，两个一样就合成更大的。别让水果堆到顶。',
    tags: ['物理', '2–5 分钟', '休闲'],
    loop: ['选位置', '丢水果', '合成更大'],
    duration: '2–5 分钟一局',
    input: '点按 / 拖动',
    hook: 'Feed 放一次“差一点合成大西瓜”；详情页做多水果和计分。',
    refs: ['合成大西瓜', 'Suika'],
    variants: ['限定水果', '双倍区', '多人'],
    note: '合成类玩法的核心是<b>空间管理</b>：容器要够小，让玩家感到压力；水果要够软，让结果可预测。'
  });
  add({
    id: 'stack', name: '叠叠乐', en: 'STACK', family: 'casual',
    blurb: '一块块往上叠，越叠越高，也越晃。',
    tags: ['时机', '1–3 分钟', '休闲'],
    loop: ['等对齐', '放下', '保持平衡'],
    duration: '1–3 分钟',
    input: '点按',
    hook: 'Feed 放一次“最后一秒稳住”；详情页做风力、移动底座。',
    refs: ['Tower Bloxx', 'Stack'],
    variants: ['风力', '移动底座', '双人'],
    note: '叠叠乐的紧张来自<b>晃动</b>：越高越晃，玩家越不敢点。别用随机失败，用可预测的物理。'
  });
  add({
    id: 'slice', name: '切水果', en: 'SLICE', family: 'casual',
    blurb: '划屏切开飞出的水果，别切炸弹。手速和节奏。',
    tags: ['滑动', '30–90 秒', '街机'],
    loop: ['划屏', '切水果', '躲炸弹'],
    duration: '30–90 秒',
    input: '滑动',
    hook: 'Feed 放一次“一刀三连”；详情页做连击和特殊水果。',
    refs: ['Fruit Ninja'],
    variants: ['连击', '限时', '双人'],
    note: '切水果的判定要<b>宽容</b>：刀光划过的轨迹比精确点更重要。宁可多判一点，也别让玩家觉得切到了没反应。'
  });

  /* ---------------- story ---------------- */
  add({
    id: 'vn', name: '视觉小说', en: 'VISUAL NOVEL', family: 'story',
    blurb: '立绘、对白、选项。故事是主玩法，选择改变结局。',
    tags: ['叙事', '20–60 分钟', '分支'],
    loop: ['读对白', '做选择', '解锁结局'],
    duration: '20–60 分钟一章',
    input: '点按 / 滑动',
    hook: 'Feed 放一个“二选一”的瞬间；详情页做完整章节和存档。',
    refs: ['Steins;Gate', '命运石之门'],
    variants: ['多结局', '时间回溯', '群像'],
    note: '视觉小说的选择要<b>有后果</b>：至少让玩家看到一句不同的台词。假选择比没选择更伤。'
  });
  add({
    id: 'textadv', name: '文字冒险', en: 'TEXT ADVENTURE', family: 'story',
    blurb: '只有文字和指令。输入、探索、解谜，靠想象力补全画面。',
    tags: ['文字', '30–120 分钟', '解谜'],
    loop: ['读描述', '输入指令', '解锁区域'],
    duration: '30–120 分钟',
    input: '点选 / 输入',
    hook: 'Feed 不适合直接放；详情页做短篇和固定选项。',
    refs: ['Zork', 'AI Dungeon'],
    variants: ['固定选项', '多结局', 'AI 生成'],
    note: '文字冒险在抖音容器里<b>不能自由输入</b>：改成预设动词和选项，保留探索感，避开键盘。'
  });
  add({
    id: 'romance', name: '恋爱养成', en: 'ROMANCE', family: 'story',
    blurb: '对话、送礼、约会。好感度是数值，也是节奏。',
    tags: ['女性向', '长线', '剧情'],
    loop: ['对话', '送礼', '解锁剧情'],
    duration: '长线，每天 10–20 分钟',
    input: '点选 / 拖拽',
    hook: 'Feed 放一次“他说了那句话”；详情页做完整好感和约会。',
    refs: ['恋与制作人', 'Mystic Messenger'],
    variants: ['多角色', '短信互动', '结局收集'],
    note: '恋爱养成的核心是<b>回应</b>：角色要记得玩家说过的话。模板化回复会立刻破坏代入。'
  });
  add({
    id: 'quiz', name: '问答', en: 'QUIZ', family: 'story',
    blurb: '出题、倒计时、四选一。知识、运气、手速。',
    tags: ['知识', '30–60 秒', '社交'],
    loop: ['读题', '选择', '看解析'],
    duration: '30–60 秒一题',
    input: '点按',
    hook: 'Feed 放一道“90% 的人答错”；详情页做题库和排位。',
    refs: ['HQ Trivia', '问答'],
    variants: ['闯关', '1v1', '每日一题'],
    note: '问答的留存靠<b>解析</b>：答错后给一个有趣的解释，玩家才会继续。只给对错，很快会腻。'
  });
  add({
    id: 'party', name: '派对 / 你画我猜', en: 'PARTY', family: 'story',
    blurb: '几个人轮流画、猜、演。规则越简单，场面越乱。',
    tags: ['多人', '10–20 分钟', '社交'],
    loop: ['出题', '画/演', '抢答'],
    duration: '10–20 分钟一局',
    input: '画布 / 选项 / 语音',
    hook: 'Feed 放一段“灵魂画手”；详情页做房间和语音。',
    refs: ['Jackbox', '你画我猜'],
    variants: ['异步猜画', '语音房', '双人'],
    note: '派对游戏的核心是<b>丢脸</b>：要允许画得丑、猜得离谱。评分别太严肃。'
  });
  add({
    id: 'async', name: '异步对战', en: 'ASYNC PVP', family: 'story',
    blurb: '不用同时在线，你打我的阵容，我打你的。像留言板上的决斗。',
    tags: ['多人', '1–3 分钟', '轻竞技'],
    loop: ['布阵', '挑战', '看回放'],
    duration: '1–3 分钟一次',
    input: '点选 / 自动战斗',
    hook: 'Feed 放一次“复仇成功”；详情页做阵容和赛季。',
    refs: ['Words With Friends', '异步对战'],
    variants: ['阵容防守', '每日 5 场', '好友复仇'],
    note: '异步对战要<b>降低等待</b>：挑战立刻出结果，不要等对方上线。回放是社交货币。'
  });
  add({
    id: 'werewolf', name: '狼人杀', en: 'SOCIAL DEDUCTION', family: 'story',
    blurb: '发言、投票、撒谎。信息在人嘴里，不在屏幕上。',
    tags: ['多人', '10–20 分钟', '语音'],
    loop: ['听发言', '盘逻辑', '投票'],
    duration: '10–20 分钟一局',
    input: '点选 / 语音',
    hook: 'Feed 放一次“全场被骗”；详情页做 6 人快速局。',
    refs: ['狼人杀', 'Among Us'],
    variants: ['6 人局', '文字局', 'AI 补位'],
    note: '社交推理的门槛是<b>发言压力</b>：给模板、给提示、给静音选项。别让不会说话的人第一局就出局。'
  });

  /* ---------------- sport ---------------- */
  add({
    id: 'racing', name: '赛车', en: 'RACING', family: 'sport',
    blurb: '加速、漂移、超车。赛道是固定的，对手是活的。',
    tags: ['竞速', '1–3 分钟', '动作'],
    loop: ['加速', '漂移过弯', '超车'],
    duration: '1–3 分钟一局',
    input: '点按 / 重力 / 拖拽',
    hook: 'Feed 放一次“最后一圈反超”；详情页做赛道和改装。',
    refs: ['Asphalt', '狂野飙车'],
    variants: ['自动加速', '漂移', '多人'],
    note: '手机赛车的核心是<b>过弯手感</b>：漂移要可预期，撞墙要有惩罚但不能直接停。先调一辆车，再做十条赛道。'
  });
  add({
    id: 'ski', name: '滑雪', en: 'SKI / SLOPE', family: 'sport',
    blurb: '一路向下，躲树、跳崖、做动作。速度就是分数。',
    tags: ['单指', '1–3 分钟', '高分'],
    loop: ['转向', '躲障碍', '落地'],
    duration: '1–3 分钟',
    input: '拖拽 / 点按跳跃',
    hook: 'Feed 放一次“贴树飞行”；详情页做动作组合和天气。',
    refs: ['Alto\u2019s Adventure', 'Ski Safari'],
    variants: ['无尽坡', '特技', '多人'],
    note: '滑雪的爽点是<b>流线</b>：转向要顺、镜头要跟、雪痕要留。别让玩家频繁刹车。'
  });
  add({
    id: 'soccer', name: '足球', en: 'SOCCER', family: 'sport',
    blurb: '传球、射门、抢断。简化到三次触球也能玩。',
    tags: ['体育', '2–5 分钟', '对抗'],
    loop: ['传球', '推进', '射门'],
    duration: '2–5 分钟一局',
    input: '拖拽 / 点按',
    hook: 'Feed 放一次“世界波”；详情页做 3v3 和赛季。',
    refs: ['Rocket League', '足球'],
    variants: ['3v3', '点球', '卡牌足球'],
    note: '手机足球要<b>简化操作</b>：自动跑位、点按传球、滑射。保留的是时机和空间，不是 22 人模拟。'
  });
  add({
    id: 'pool', name: '台球', en: 'POOL', family: 'sport',
    blurb: '瞄准、力度、角度。一杆下去，球路自己展开。',
    tags: ['物理', '1–3 分钟', '1v1'],
    loop: ['瞄准', '控力度', '进球'],
    duration: '1–3 分钟一局',
    input: '拖拽 / 松手',
    hook: 'Feed 放一次“一杆清台”；详情页做 8 球和好友对战。',
    refs: ['8 Ball Pool'],
    variants: ['8 球', '斯诺克', '限时'],
    note: '台球的辅助线要<b>克制</b>：给方向不给完整反弹，否则一杆清台太容易，失去成就感。'
  });
  add({
    id: 'golf', name: '高尔夫', en: 'GOLF', family: 'sport',
    blurb: '选杆、瞄准、控制力度。风、坡度、草纹都在影响结果。',
    tags: ['物理', '1–3 分钟', '休闲'],
    loop: ['选杆', '瞄准', '推杆'],
    duration: '1–3 分钟一洞',
    input: '拖拽 / 松手',
    hook: 'Feed 放一次“一杆进洞”；详情页做 18 洞和风向。',
    refs: ['Golf Clash'],
    variants: ['迷你高尔夫', '限时', '多人'],
    note: '高尔夫的核心是<b>力度条</b>：三次点击（方向、力度、精度）比一次拖拽更有仪式感。'
  });
  add({
    id: 'bowling', name: '保龄球', en: 'BOWLING', family: 'sport',
    blurb: '选球、助走、出手。全中还是补中，就看那一下。',
    tags: ['物理', '1–2 分钟', '休闲'],
    loop: ['选球', '控制方向', '全中'],
    duration: '1–2 分钟一局',
    input: '滑动 / 松手',
    hook: 'Feed 放一次“全中”；详情页做联赛和球道。',
    refs: ['Bowling'],
    variants: ['全中挑战', '多人', '特殊球'],
    note: '保龄球的爽点是<b>倒瓶的连锁</b>：物理要真，声音要脆。别用脚本直接清屏。'
  });

  /* ---------------- attach metadata to the 8 playable prototypes ---------------- */
  const meta = {
    jump: {
      family: 'action', playable: true,
      blurb: '点一下起跳，跳过地刺与断崖。速度只涨不落，失误就重来。',
      tags: ['单指', '60–90 秒', '高分'],
      loop: ['点按起跳', '躲地刺', '速度提分'],
      duration: '60–90 秒',
      input: '单指点击',
      hook: 'Feed 里三个障碍就能看懂；详情页加二段跳、随机地形和皮肤。',
      refs: ['Geometry Dash', 'Jetpack Joyride'],
      variants: ['二段跳', '随机地形', '追尾 Boss'],
      note: '单键跳跃的核心是<b>节奏</b>：障碍间距要跟着速度变，不能固定。玩家背的是节奏，不是位置。'
    },
    rhythm: {
      family: 'action', playable: true,
      blurb: '四轨落点，卡拍命中。Perfect 的甜区只有 150 毫秒，连击越高分越重。',
      tags: ['音游', '30 秒', '单指 / 四轨'],
      loop: ['看落点', '卡拍点击', '连击'],
      duration: '30 秒一局',
      input: '单指 / 四轨点按',
      hook: 'Feed 用一首 15 秒的短曲；详情页做完整曲目和难度。',
      refs: ['Cytus', '节奏大师'],
      variants: ['双轨', '长按', '双人'],
      note: '音游的判定必须<b>和音乐对齐</b>：先做音频时钟，再做判定。用 setTimeout 一定会漂。'
    },
    dodge: {
      family: 'action', playable: true,
      blurb: '按住拖动飞船穿过陨石带。擦身而过加分，正面撞上扣一颗心。',
      tags: ['拖拽', '60 秒', '动作'],
      loop: ['拖动走位', '擦身得分', '吃道具'],
      duration: '60 秒',
      input: '单指拖拽',
      hook: 'Feed 放一次“擦弹”；详情页加武器和 Boss。',
      refs: ['Sky Force', 'Archero'],
      variants: ['自动射击', 'Boss', '多机编队'],
      note: '弹幕游戏的手机版要<b>缩小判定</b>：视觉很大，实际碰撞很小。擦弹奖励让玩家敢贴近。'
    },
    match3: {
      family: 'puzzle', playable: true,
      blurb: '点两块相邻晶石交换，凑成三连。连锁每跳一级，得分翻一倍。',
      tags: ['交换', '20 步', '解谜'],
      loop: ['找三连', '交换', '连锁'],
      duration: '1–3 分钟一关',
      input: '点按 / 拖拽',
      hook: 'Feed 放一次“五连消”；详情页做目标、障碍和道具。',
      refs: ['Candy Crush', 'Bejeweled'],
      variants: ['限步', '限时', '特殊块'],
      note: '三消的难度来自<b>目标</b>，不是棋盘大小：限步、限色、障碍。先定目标，再设计棋盘。'
    },
    sling: {
      family: 'puzzle', playable: true,
      blurb: '向后拉弓，松手发射。抛物线越过山脊，五发子弹打完看总分。',
      tags: ['拖拽', '45 秒', '物理'],
      loop: ['拉弓', '瞄准', '松手'],
      duration: '45 秒一局',
      input: '单指拖拽',
      hook: 'Feed 放一次“一箭穿三”；详情页做多关卡和道具。',
      refs: ['Angry Birds', 'Bowmasters'],
      variants: ['多目标', '风', '道具'],
      note: '弹弓的核心是<b>可复现的物理</b>：同样的角度和力度必须落同一点，玩家才会去钻研。'
    },
    memory: {
      family: 'puzzle', playable: true,
      blurb: '十六张牌，八对图案。每翻两张，记住位置，用最少的步数清台。',
      tags: ['点击', '40 秒', '休闲'],
      loop: ['翻牌', '记位置', '配对'],
      duration: '40 秒一局',
      input: '单指点击',
      hook: 'Feed 放一次“最后两张”；详情页做主题牌面和限时。',
      refs: ['Memory', '翻牌记忆'],
      variants: ['限时', '多主题', '多人'],
      note: '记忆配对的难度靠<b>牌数</b>和<b>翻牌节奏</b>：翻牌动画不能太快，否则玩家记不住。'
    },
    merge: {
      family: 'casual', playable: true,
      blurb: '滑动合并同值矿块，数字翻倍，直到 2048 或棋盘堵死。',
      tags: ['滑动', '3–5 分钟', '数值成长'],
      loop: ['滑动合并', '腾出格子', '冲 2048'],
      duration: '3–5 分钟一局',
      input: '单指滑动 / 方向键',
      hook: 'Feed 放一次“一步合出 512”；详情页加随机障碍和每日棋盘。',
      refs: ['2048', 'Threes'],
      variants: ['限步', '障碍块', '双人抢分'],
      note: '2048 的张力来自<b>格子压力</b>：能动的步数越来越少。别加撤销，犹豫本身就是玩法。'
    },
    idle: {
      family: 'idle', playable: true,
      blurb: '点碎晶矿换矿石，买无人机自动开采。前三十秒，数字要翻三倍。',
      tags: ['点击', '长线', '放置'],
      loop: ['点击挖矿', '买设施', '自动产出'],
      duration: '长线，前 3 分钟见成长',
      input: '单指点击',
      hook: 'Feed 放一次“数字暴涨”；详情页做离线收益和转生。',
      refs: ['Cookie Clicker', 'AdVenture Capitalist'],
      variants: ['离线收益', '转生', '多矿脉'],
      note: '点击放置的前 30 秒必须<b>持续有反馈</b>：每次点击数字变大、音调变高。先给爽，再谈长线。'
    }
  };
  SG.games.forEach(g => {
    if (meta[g.id]) Object.assign(g, meta[g.id]);
    if (!g.family) g.family = 'casual';
    if (!g.loop) g.loop = ['操作', '反馈', '成长'];
    if (!g.playable) g.playable = !!g.mount;
  });

  ADD.forEach(g => SG.games.push(g));

  const order = SG.gameFamilies.map(f => f.id);
  SG.games.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family));
})();
