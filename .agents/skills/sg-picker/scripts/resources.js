#!/usr/bin/env node
/* Query the sg-picker resource directory (-- root: ../../../../showcase/js). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const JS_DIR = path.resolve(__dirname, '../../../../showcase/js');
const FILES = ['ns.js', 'design.js', 'music.js', 'resources.js'];
const LANG_ALIAS = { en: 'EN', zh: '中文', ja: '日文', multi: '多语言' };
const CATEGORY_LABEL = { design: '美术设计', music: '音乐', resources: '素材站' };

function load() {
  const sandbox = { window: {} };
  sandbox.window.window = sandbox.window;
  for (const f of FILES) {
    vm.runInNewContext(fs.readFileSync(path.join(JS_DIR, f), 'utf8'), sandbox, { filename: f });
  }
  const SG = sandbox.window.SG;
  const families = new Map();
  const put = (kind, list) => list.forEach(f => families.set(kind + ':' + f.id, f));
  put('design', SG.designFamilies);
  put('music', SG.musicFamilies);
  put('resources', SG.resourceFamilies);
  const all = [];
  const add = (kind, list) => list.forEach(i => all.push({
    kind,
    family: i.family || i.category,
    familyName: (families.get(kind + ':' + i.family) || {}).name || i.family,
    sub: i.sub || '',
    subName: i.sub ? ((families.get(kind + ':' + i.family) || {}).subs || []).filter(s => s.id === i.sub).map(s => s.name)[0] || i.sub : '',
    name: i.name, url: i.url, blurb: i.blurb, pricing: i.pricing, lang: i.lang,
    tags: i.tags || [], note: i.note || ''
  }));
  add('design', SG.designSites);
  add('music', SG.musicSites);
  add('resources', SG.resources);
  return { all, families, SG };
}

function usage() {
  console.error(`用法: resources.js [--q 关键词] [--category design|music|resources] [--family id] [--sub id]
                   [--lang 中文|EN|日文|多语言] [--pricing 免费|免费+付费|付费]
                   [--tag 标签] [--has-url] [--limit N] [--json]
无参数 / --families = 列出全部分类、子类与条目数。`);
  process.exit(2);
}

function parseArgs(argv) {
  const o = { q: [], tag: [], limit: 0, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => { if (i + 1 >= argv.length) usage(); return argv[++i]; };
    if (a === '--q' || a === '--search') o.q.push(next());
    else if (a === '--category') o.category = next();
    else if (a === '--family') o.family = next();
    else if (a === '--sub') o.sub = next();
    else if (a === '--lang') { const v = next(); o.lang = LANG_ALIAS[v.toLowerCase()] || v; }
    else if (a === '--pricing') o.pricing = next();
    else if (a === '--tag') o.tag.push(next());
    else if (a === '--has-url') o.hasUrl = true;
    else if (a === '--limit') o.limit = parseInt(next(), 10) || 0;
    else if (a === '--json') o.json = true;
    else if (a === '--families') o.families = true;
    else if (a === '--help' || a === '-h') usage();
    else usage();
  }
  return o;
}

const opt = parseArgs(process.argv.slice(2));
const { all, families, SG } = load();

/* Bare invocation: show the taxonomy with counts instead of dumping all 235 entries. */
if (!opt.json && !opt.families && !opt.q.length && !opt.category && !opt.family && !opt.sub &&
    !opt.lang && !opt.pricing && !opt.tag.length && !opt.hasUrl) opt.families = true;

function matches(item) {
  if (opt.category && item.kind !== opt.category) return false;
  if (opt.family && item.family !== opt.family) return false;
  if (opt.sub && item.sub !== opt.sub) return false;
  if (opt.lang && item.lang !== opt.lang) return false;
  if (opt.pricing && item.pricing.indexOf(opt.pricing) < 0) return false;
  if (opt.hasUrl && !/^https?:\/\//.test(item.url || '')) return false;
  for (const t of opt.tag) {
    if (!item.tags.some(x => x.toLowerCase().includes(t.toLowerCase()))) return false;
  }
  for (const q of opt.q) {
    const hay = [item.name, item.url, item.blurb, item.note, item.familyName, item.subName, ...item.tags].join(' ').toLowerCase();
    if (!q.toLowerCase().split(/\s+/).filter(Boolean).every(tok => hay.includes(tok))) return false;
  }
  return true;
}

const hits = all.filter(matches);
const limited = opt.limit > 0 ? hits.slice(0, opt.limit) : hits;

if (opt.json) {
  process.stdout.write(JSON.stringify({ total: hits.length, items: limited }, null, 2) + '\n');
  process.exit(0);
}

if (opt.families) {
  for (const [kind, label] of Object.entries(CATEGORY_LABEL)) {
    console.log(`\n[${kind}] ${label}`);
    const list = kind === 'design' ? SG.designFamilies : kind === 'music' ? SG.musicFamilies : SG.resourceFamilies;
    for (const f of list) {
      const n = all.filter(i => i.kind === kind && i.family === f.id).length;
      console.log(`  ${f.id} · ${f.name} (${n}) — ${f.note || ''}`);
      for (const s of f.subs || []) {
        const sn = all.filter(i => i.kind === kind && i.family === f.id && i.sub === s.id).length;
        console.log(`      └ ${s.id} · ${s.name} (${sn})`);
      }
    }
  }
  process.exit(0);
}

if (!hits.length) {
  console.error('没有匹配的站点。试试放宽 --q / 去掉过滤条件，或运行 --families 看分类。');
  process.exit(1);
}

console.log(`命中 ${hits.length} 个站点${hits.length > limited.length ? `（显示前 ${limited.length} 个）` : ''}`);
for (const i of limited) {
  const cat = [CATEGORY_LABEL[i.kind], i.familyName, i.subName].filter(Boolean).join(' / ');
  console.log(`\n## ${i.name}  [${i.pricing}] [${i.lang}]  (${cat})`);
  console.log(`   URL: ${i.url}`);
  console.log(`   用途: ${i.blurb}`);
  if (i.tags.length) console.log(`   标签: ${i.tags.join(', ')}`);
  if (i.note) console.log(`   注意: ${i.note}`);
}
