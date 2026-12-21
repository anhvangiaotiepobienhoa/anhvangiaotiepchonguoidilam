// node check.mjs — kiểm tra kết quả build; thoát mã 1 nếu có lỗi.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const cfg = JSON.parse(read('seo.config.json'));
const files = Object.keys(JSON.parse(read('build-manifest.json')));
const errors = [];
const bad = (f, m) => errors.push(`${f}: ${m}`);
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const seen = { title: new Map(), description: new Map(), keywords: new Map(), hashtags: new Map(), h1: new Map(), canonical: new Map() };
let links = 0, broken = 0;
const target = u => { const p = u.split(/[?#]/)[0].replace(/^\//, ''); return p === '' ? 'index.html' : /\.\w+$/.test(p) ? p : p + '.html'; };

for (const f of files) {
  const h = read(f);
  const meta = n => un(h.match(new RegExp(`<meta name="${n}" content="([^"]*)"`))?.[1] ?? '');
  const h1s = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  const v = { title: un(h.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''), description: meta('description'), keywords: meta('keywords'), hashtags: meta('hashtags'), h1: un(h1s[0]?.[1] ?? ''), canonical: h.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '' };
  if (h1s.length !== 1) bad(f, `có ${h1s.length} thẻ H1`);
  const tl = [...v.title].length, dl = [...v.description].length;
  if (!tl || tl > 60) bad(f, `title dài ${tl}`);
  if (dl < 120 || dl > 158) bad(f, `description dài ${dl}`);
  for (const [k, val] of Object.entries(v)) {
    if (!val) bad(f, `thiếu ${k}`);
    const key = val.toLocaleLowerCase('vi');
    if (seen[k].has(key)) bad(f, `trùng ${k} với ${seen[k].get(key)}`); else seen[k].set(key, f);
  }
  const want = cfg.site.url + '/' + (f === 'index.html' ? '' : f.slice(0, -5));
  if (v.canonical !== want) bad(f, 'canonical sai');
  for (const need of ['property="og:title"', 'name="twitter:card"', 'class="tags"', cfg.site.streetAddress, cfg.site.ward, cfg.site.city, cfg.site.phone]) if (!h.includes(need)) bad(f, 'thiếu ' + need);
  if (f !== 'index.html' && !h.includes('class="breadcrumb"')) bad(f, 'thiếu breadcrumb');
  try { JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); } catch { bad(f, 'JSON-LD lỗi'); }
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  if (ids.size !== [...h.matchAll(/\sid="([^"]+)"/g)].length) bad(f, 'trùng id');
  for (const m of h.matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    const u = m[1];
    if (/^(https?:|tel:|mailto:|data:)/.test(u)) continue;
    links++;
    if (u.startsWith('#')) { if (!['#main-content', '#content'].includes(u)) { broken++; bad(f, 'điều hướng bằng #neo: ' + u); } continue; }
    if (!u.startsWith('/') || !exists(target(u))) { broken++; bad(f, 'liên kết hỏng: ' + u); }
  }
}
// Mọi trang phải được ít nhất một trang khác liên kết tới
const linked = new Set(files.flatMap(f => [...read(f).matchAll(/<a\b[^>]*?href="(\/[^"#?]*)"/g)].map(m => target(m[1])).filter(t => t !== f)));
for (const f of files) if (!linked.has(f)) bad(f, 'trang mồ côi');
const sm = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const u of sm) if (!exists(target(u.slice(cfg.site.url.length)))) bad('sitemap.xml', 'URL không có trang: ' + u);
for (const line of read('_redirects').trim().split('\n').filter(Boolean)) if (!exists(target(line.split(' ')[1]))) bad('_redirects', 'đích không tồn tại: ' + line);

const dup = errors.filter(e => /trùng (title|description)/.test(e)).length;
console.log(`Trang: ${files.length} · sitemap: ${sm.length} URL · title/description trùng: ${dup} · liên kết nội bộ: ${links} · hỏng: ${broken} · lỗi: ${errors.length}`);
if (errors.length) { console.error(errors.slice(0, 60).join('\n')); process.exit(1); }
