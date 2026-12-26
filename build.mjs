// node build.mjs — dựng toàn bộ trang tĩnh. Không cần cài thư viện nào.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import './render.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const { esc, slug, roleSlug, SUFFIX, url: pathOf } = globalThis.Render;
const readText = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const readJson = f => JSON.parse(readText(f));
const write = (f, c) => { const p = path.join(ROOT, f); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== c) fs.writeFileSync(p, c); };
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

const cfg = readJson('seo.config.json');
const S = cfg.site;
const data = readJson('data.json');
const lessons = readJson('industrial_lessons.json');
const ADDRESS = `${S.streetAddress}, ${S.ward}, ${S.city}`;
const abs = s => S.url + pathOf(s);
const href = pathOf;
const assetUrl = name => S.url + '/' + name;
const fileOf = s => s ? s + SUFFIX + '.html' : 'index.html';
const V = f => `/${f}?v=${sha(readText(f))}`;

function templates(file) {
  return [...readText(file).matchAll(/<template data-id="([^"]+)"(?: data-name="([^"]*)")?>\n([\s\S]*?)\n<\/template>/g)].map(m => ({ id: m[1], name: m[2], html: m[3] }));
}
const tabT = Object.fromEntries(templates('content-tabs.tpl').map(t => [t.id, t.html]));
const guideT = templates('content-guides.tpl');

/* ---------- SEO ---------- */
const len = s => [...s.normalize('NFC')].length;
const tagOf = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').split(/[^A-Za-z0-9]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('');
const FILL = ['', ' Miễn phí.', ' Học miễn phí.', ' Dành cho người đi làm.', ' Xem ngay trên điện thoại.', ' Học miễn phí, không cần đăng ký.', ' Học miễn phí, không cần đăng ký hay đăng nhập.'];
function fromTemplate(kind, s, vars) {
  const t = cfg.templates[kind];
  const fill = x => x.replace(/\{(\w+)\}/g, (_, k) => k === 'tag' ? tagOf(vars.name) : vars[k]);
  const over = cfg.pages[s] || {};
  const title = over.title ?? t.title.map(fill).find(x => len(x) <= 60);
  const description = over.description ?? t.description.map(fill).flatMap(d => FILL.map(f => d + f)).find(x => len(x) >= 120 && len(x) <= 158);
  if (!title || !description) throw new Error(`Không tạo được title/description cho "${s}": thêm mục "${s}" vào "pages" trong seo.config.json`);
  return { title, description, h1: over.h1 ?? fill(t.h1), keywords: over.keywords ?? fill(t.keywords), hashtags: over.hashtags ?? fill(t.hashtags), nav: over.nav ?? vars.name };
}

/* ---------- Danh sách trang ---------- */
const pages = new Map();
function add(s, seo, extra) {
  if (pages.has(s)) throw new Error('Trùng đường dẫn: ' + s);
  pages.set(s, { slug: s, ...seo, ...extra });
}
const seoOf = s => { const c = cfg.pages[s]; if (!c) throw new Error(`Thiếu cấu hình SEO cho "${s || '(trang chủ)'}" trong seo.config.json`); return c; };

const TAB_ORDER = ['', 'khoa-hoc-tieng-anh-giao-tiep-cho-nguoi-di-lam', 'lo-trinh', 'ky-nang', 'ngu-phap-tu-vung', 'tieng-anh-cong-so', 'phat-am', 'phuong-phap', 'nganh-nghe', 'vi-tri-cong-viec', 'bai-hoc-chuyen-sau', 'doi-song', 'thuat-ngu', 'hoi-dap', 'encyclopedia', 'knowledge-explorer', 'learning-hub', 'phrase-bank', 'practice-center', 'tieng-anh-cong-nghiep', 'lien-he'];
const SOURCE = { 'tieng-anh-cong-so': 'cong-so' };
// Tab mới: thêm <template data-id="slug"> vào content-tabs.tpl và mục "slug" vào "pages" là tự xuất hiện trong menu.
const extraTabs = Object.keys(tabT).filter(id => !TAB_ORDER.includes(id) && !['gioi-thieu', 'cong-so', 'industrial'].includes(id));
TAB_ORDER.splice(TAB_ORDER.length - 1, 0, ...extraTabs);
for (const s of TAB_ORDER) add(s, seoOf(s), { kind: 'tab' });
for (const g of guideT) add(g.id, seoOf(g.id), { kind: 'guide', parent: 'bai-hoc-chuyen-sau', body: g.html, name: g.name });

const officeBoxes = [...tabT['cong-so'].matchAll(/<div class="box"><h3>(.*?)<\/h3><ul class="ph">([\s\S]*?)<\/ul><\/div>/g)].map(m => {
  const name = m[1].replace(/\s*\(.*\)$/, '');
  return { label: m[1], name, items: [...m[2].matchAll(/<li class="f">(.*?)<em>(.*?)<\/em><\/li>/g)].map(x => [x[1], x[2]]) };
});
const split = l => { const [vi, en] = l.split(' · '); return { name: vi, en: en || vi }; };
function phrasePage(kind, label, name, en, items, parent) {
  const t = cfg.templates[kind], s = t.prefix + slug(name);
  add(s, fromTemplate(kind, s, { name, en }), { kind, parent, label, items });
  return pages.get(s);
}
const office = officeBoxes.map(b => phrasePage('office', b.label, b.name, b.name, b.items, 'tieng-anh-cong-so'));
const jobs = data.jobs.map(([l, i]) => { const { name, en } = split(l); return phrasePage('job', l, name, en, i.map(x => x.split('|')), 'nganh-nghe'); });
const life = data.life.map(([l, i]) => { const { name, en } = split(l); return phrasePage('life', l, name, en, i.map(x => x.split('|')), 'doi-song'); });
const roles = data.roles.map(r => {
  const s = roleSlug(r), [en, name] = r[1].split(' · ');
  add(s, fromTemplate('role', s, { name, en }), { kind: 'role', parent: 'vi-tri-cong-viec', label: r[1], role: r });
  return pages.get(s);
});
const domainNames = [...new Set(lessons.map(l => l.domain))];
const domains = domainNames.map(d => {
  const s = cfg.templates.domain.prefix + slug(d);
  add(s, fromTemplate('domain', s, { name: d }), { kind: 'domain', parent: 'tieng-anh-cong-nghiep', label: d });
  return pages.get(s);
});
const lessonPages = lessons.map(l => {
  const s = cfg.templates.lesson.prefix + slug(l.title);
  add(s, fromTemplate('lesson', s, { name: l.title, group: l.domain }), { kind: 'lesson', parent: cfg.templates.domain.prefix + slug(l.domain), label: l.title, lesson: l });
  return pages.get(s);
});

/* ---------- Khối dùng lại ---------- */
const P = s => pages.get(s);
const card = (p, text) => `<article class="box f"><h3><a href="${href(p.slug)}">${esc(p.label || p.h1)}</a></h3><p>${esc(text || p.description)}</p></article>`;
const linkList = list => `<ul class="link-list">${list.map(p => `<li class="f"><a href="${href(p.slug)}">${esc(p.label || p.nav || p.h1)}</a></li>`).join('')}</ul>`;
const related = (title, list) => list.length ? `<nav class="related" aria-label="${title}"><h2>${title}</h2>${linkList(list)}</nav>` : '';
const tags = p => `<p class="tags">${p.hashtags.split(/\s+/).map(t => `<span>${esc(t)}</span>`).join(' ')}</p>`;

function phraseLi([en, vi], f = true) {
  const text = en.trim(), ipa = data.ipa[text];
  return `<li${f ? ' class="f"' : ''}>${esc(text)}<em>${esc(vi)}</em><span class="phrase-tools">${ipa ? `<small class="inline-ipa">/${esc(ipa)}/ · IPA tham khảo (US)</small>` : ''} <button type="button" class="sound" data-speak="${esc(text)}">🔊 Nghe</button></span></li>`;
}
const phraseBox = p => `<div class="box"><h3><a href="${href(p.slug)}">${esc(p.label)}</a></h3><ul class="ph">${p.items.map(x => phraseLi(x)).join('')}</ul></div>`;

const ANCHORS = {
  'gioi-thieu': '', 'lo-trinh': 'lo-trinh', 'ky-nang': 'ky-nang', 'ngu-phap-tu-vung': 'ngu-phap-tu-vung', 'cong-so': 'tieng-anh-cong-so', 'phat-am': 'phat-am', 'phuong-phap': 'phuong-phap', 'nganh-nghe': 'nganh-nghe', 'vi-tri-cong-viec': 'vi-tri-cong-viec', 'bai-hoc-chuyen-sau': 'bai-hoc-chuyen-sau', 'doi-song': 'doi-song', 'thuat-ngu': 'thuat-ngu', 'hoi-dap': 'hoi-dap', 'encyclopedia': 'encyclopedia', 'knowledge-explorer': 'knowledge-explorer', 'learning-hub': 'learning-hub', 'phrase-bank': 'phrase-bank', 'practice-center': 'practice-center', 'industrial-library-real': 'tieng-anh-cong-nghiep'
};
const relink = h => h.replace(/href="#([\w-]+)"/g, (m, a) => a in ANCHORS ? `href="/${ANCHORS[a]}"` : m).replace(/href="\/(tieng-anh-[\w-]+)\.html"/g, 'href="/$1"');

const faqOf = html => [...html.matchAll(/<summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m => [strip(m[1]), strip(m[2])]);
const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const strip = h => unescape(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/* ---------- Nội dung từng trang ---------- */
const COURSE = 'khoa-hoc-tieng-anh-giao-tiep-cho-nguoi-di-lam';
const contactBlock = () => `<div class="box contact-box"><p><b>${esc(S.name)}</b></p><p>Địa chỉ: ${esc(ADDRESS)}</p><p>Điện thoại / Zalo ${esc(S.contactName)}: <a href="tel:${S.phoneRaw}">${S.phone}</a></p><p><a class="btn" href="tel:${S.phoneRaw}">Gọi điện</a> <a class="btn btn-light" href="https://zalo.me/${S.phoneRaw}" target="_blank" rel="noopener">Nhắn Zalo</a></p></div>`;

function body(p) {
  const h1 = `<h1>${esc(p.h1)}</h1>`;
  if (p.kind === 'tab') return tabBody(p, h1);
  if (p.kind === 'office' || p.kind === 'job' || p.kind === 'life') {
    return `${h1}<p>${esc(p.description)}</p><section class="box"><h2>${esc(p.label)}</h2><ul class="ph">${p.items.map(x => phraseLi(x)).join('')}</ul></section><p class="note">Nghe từng câu, nhắc lại thành tiếng, rồi thay thông tin theo công việc thật của bạn. Phiên âm và giọng đọc trên thiết bị chỉ để tham khảo.</p>`;
  }
  if (p.kind === 'role') return `${h1}<article class="role-detail">${globalThis.Render.role(p.role, { h: 2 })}</article>`;
  if (p.kind === 'domain') {
    const list = lessonPages.filter(x => x.lesson.domain === p.label);
    return `${h1}<p>${esc(p.description)}</p><div class="grid">${list.map(x => card(x, x.lesson.elements.find(e => e.type === 'context')?.content_vi)).join('')}</div>`;
  }
  if (p.kind === 'lesson') return `${h1}<article class="industrial-real-detail">${globalThis.Render.lesson(p.lesson, { h: 2 })}</article>`;
  throw new Error('Loại trang lạ: ' + p.kind);
}

function tabBody(p, h1) {
  const s = p.slug, src = () => { const h = tabT[SOURCE[s] || s]; if (h === undefined) throw new Error('Thiếu nội dung cho tab ' + s); return relink(h); };
  if (s === '') {
    const t = tabT['gioi-thieu'].replace(/<div class="lead">\s*<div>/, `<div class="lead">\n<div>\n${h1}`);
    return `<section id="gioi-thieu">${relink(t)}
<p>Bạn đang tìm lớp <strong>anh văn giao tiếp cho người đi làm</strong> ở khu vực Biên Hoà? ${esc(S.contactName)} nhận tư vấn tại ${esc(S.ward)}, ${esc(S.city)}. Website có sẵn phần <a href="/tieng-anh-cong-so">tiếng Anh công sở</a> và bài <a href="/tieng-anh-giao-tiep-cong-so">giao tiếp công sở</a> để bạn tự ôn anh văn giao tiếp trước và sau giờ làm.</p></section>
<section class="upgrade-section"><h2>Khóa học tại Biên Hoà</h2><p>Chào hỏi, trao đổi công việc, hỏi lại cho rõ, phản hồi, họp và thuyết trình.</p><p><a class="btn" href="/${COURSE}">Xem khóa học</a> <a class="btn btn-light" href="/lien-he">Địa chỉ và liên hệ</a></p></section>
<section class="upgrade-section"><h2>Bài học theo ngành nghề</h2><div class="grid">${guideT.map(g => card({ ...P(g.id), label: g.name })).join('')}</div></section>`;
  }
  if (s === COURSE) return `${h1}<p>Khóa học Tiếng Anh Giao Tiếp dành cho người đi làm do ${esc(S.contactName)} phụ trách tại khu vực Biên Hoà. Phương châm của khóa: học để dùng, học để bứt phá.</p>
<h2>Mục tiêu khóa học</h2><ul><li>Giao tiếp tự tin nơi công sở.</li><li>Phản xạ nhanh trong các tình huống.</li><li>Nâng cao cơ hội thăng tiến.</li><li>Lộ trình thực tế, hướng đến hiệu quả rõ rệt.</li></ul>
<h2>Chủ đề giao tiếp nơi làm việc</h2><ol><li>Chào hỏi (Greeting)</li><li>Trao đổi công việc (Discussing Work)</li><li>Hỏi lại cho rõ (Asking for Clarification)</li><li>Đưa phản hồi (Giving Feedback)</li><li>Họp và thuyết trình (Meeting &amp; Presentation)</li></ol>
<h2>Đăng ký tư vấn</h2><p>Học phí, lịch học và trình độ đầu vào: vui lòng liên hệ trực tiếp.</p>${contactBlock()}`;
  if (s === 'lien-he') return `${h1}${contactBlock()}<p>Email: <a href="mailto:thandongtre@gmail.com">thandongtre@gmail.com</a>. Vị trí gần Công viên 30/4 Hố Nai.</p><h2>Bản đồ đường đi</h2><div class="map-frame">${data.map.replace(/title="[^"]*"/, `title="Bản đồ ${esc(S.name)}"`)}</div>`;
  if (s === 'cong-so' || s === 'tieng-anh-cong-so') {
    const intro = src().slice(0, src().indexOf('<div class="grid">'));
    return `${h1}${intro}<div class="grid">${office.map(phraseBox).join('')}</div>`;
  }
  if (s === 'nganh-nghe') return `${h1}${src().replace(/<div class="grid" id="jobs"><\/div>/, `<div class="grid">${jobs.map(phraseBox).join('')}</div>`)}`;
  if (s === 'doi-song') return `${h1}${src().replace(/<div class="grid" id="life"><\/div>/, `<div class="grid">${life.map(phraseBox).join('')}</div>`)}`;
  if (s === 'phrase-bank' || s === 'encyclopedia' || s === 'learning-hub' || s === 'practice-center' || s === 'knowledge-explorer' || s === 'vi-tri-cong-viec' || s === 'bai-hoc-chuyen-sau') {
    let h = src().replace(/<div class="section-heading"><div>([\s\S]*?)<\/div>([\s\S]*?)<\/div>\s*/, (m, a, b) => `<div class="section-heading"><div>${a.replace(/(<p class="eyebrow">[\s\S]*?<\/p>)?/, x => x + h1)}</div>${b}</div>\n`);
    if (!h.includes(h1)) h = h1 + h;
    if (s === 'vi-tri-cong-viec') {
      const groups = [...new Set(data.roles.map(r => r[0]))];
      h = h.replace(/(<select id="role-group"[^>]*>)([\s\S]*?)(<\/select>)/, (m, a, b, c) => a + b + groups.map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('') + c)
        .replace(/<div id="role-list"([^>]*)><\/div>/, `<div id="role-list"$1>${data.roles.map((r, i) => `<a href="/${roleSlug(r)}" class="role-choice" data-role="${i}" aria-pressed="${i === 0}"><strong>${esc(r[1])}</strong><small>${esc(r[0])}</small></a>`).join('')}</div>`)
        .replace(/(<article id="role-detail"[^>]*>)[\s\S]*?(<\/article>)/, (m, a, b) => a + globalThis.Render.role(data.roles[0], { h: 4, title: true }) + b);
    }
    if (s === 'practice-center') {
      const x = data.quiz[0];
      h = h.replace(/(<h3 id="quiz-question">)[\s\S]*?(<\/h3>)/, (m, a, b) => a + esc(x.q) + b).replace(/(<div class="quiz-options" id="quiz-options">)[\s\S]*?(<\/div>)/, (m, a, b) => a + x.o.map((v, i) => `<button type="button" class="quiz-option" data-answer="${i}">${esc(v)}</button>`).join('') + b).replace(/Câu 1 \/ \d+/, `Câu 1 / ${data.quiz.length}`);
    }
    return h;
  }
  if (s === 'tieng-anh-cong-nghiep') {
    let h = tabT.industrial.replace(/<section id="industrial-library-real"[^>]*>|<\/section>\s*$/g, '')
      .replace(/<h2>[\s\S]*?<\/h2>/, h1)
      .replace(/(<select id="ir-domain"[^>]*>)([\s\S]*?)(<\/select>)/, (m, a, b, c) => a + b + [...domainNames].sort((x, y) => x.localeCompare(y, 'vi')).map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('') + c)
      .replace('Đang tải thư viện...', `${lessons.length} / ${lessons.length} chuyên mục`)
      .replace(/(<div id="ir-list"[^>]*>)(<\/div>)/, (m, a, b) => a + lessons.map((l, i) => `<a href="/cn-${slug(l.title)}" class="ir-topic" data-i="${i}" aria-pressed="${i === 0}"><small>${esc(l.domain)}</small><strong>${esc(l.title)}</strong><span class="ir-draft">Bản thảo · chờ thẩm định</span></a>`).join('') + b)
      .replace(/(<article id="ir-detail"[^>]*>)[\s\S]*?(<\/article>)/, (m, a, b) => a + globalThis.Render.lesson(lessons[0], { h: 4, title: true }) + b);
    return `<div class="industrial-real-section">${h}</div><h2>10 nhóm chuyên môn</h2>${linkList(domains)}`;
  }
  return `${h1}\n${src()}`;
}

/* ---------- Liên kết nội bộ ---------- */
function explore(p) {
  if (p.kind === 'tab') {
    const list = TAB_ORDER.filter(Boolean);
    const i = list.indexOf(p.slug);
    return related('Khám phá thêm', Array.from({ length: 6 }, (_, k) => P(list[(i + 1 + k) % list.length])).filter(x => x.slug !== p.slug));
  }
  const sib = [...pages.values()].filter(x => x.kind === p.kind && x.parent === p.parent);
  const i = sib.indexOf(P(p.slug));
  const near = sib.length > 9 ? Array.from({ length: 6 }, (_, k) => sib[(i + 1 + k) % sib.length]) : sib.filter(x => x !== sib[i]);
  const extra = { office: ['tieng-anh-giao-tiep-cong-so', 'phrase-bank', COURSE], job: ['vi-tri-cong-viec', 'bai-hoc-chuyen-sau', COURSE], life: ['phat-am', 'phrase-bank', COURSE], role: ['nganh-nghe', 'phuong-phap', COURSE], guide: ['tieng-anh-cong-so', 'practice-center', COURSE], domain: ['tieng-anh-cong-nghiep', 'tieng-anh-san-xuat', COURSE], lesson: [p.parent, 'tieng-anh-cong-nghiep', COURSE] }[p.kind];
  return related('Bài liên quan', near) + related('Khám phá thêm', extra.map(P));
}
function crumbs(p) {
  if (!p.slug) return [p];
  const chain = [p];
  for (let x = p; x.parent; x = P(x.parent)) chain.unshift(P(x.parent));
  return [P(''), ...chain];
}
const crumbName = p => p.slug === '' ? 'Trang chủ' : p.kind === 'tab' || p.kind === 'guide' ? p.nav : p.label;
const crumbHtml = p => p.slug ? `<nav class="breadcrumb" aria-label="Đường dẫn">${crumbs(p).map((c, i, a) => i < a.length - 1 ? `<a href="${href(c.slug)}">${esc(crumbName(c))}</a>` : `<span aria-current="page">${esc(crumbName(c))}</span>`).join(' › ')}</nav>` : '';

/* ---------- JSON-LD ---------- */
const orgId = S.url + '/#school';
function jsonLd(p, html) {
  const url = abs(p.slug);
  const g = [
    { '@type': ['EducationalOrganization', 'LocalBusiness'], '@id': orgId, name: S.name, url: S.url + '/', telephone: '+84' + S.phoneRaw.slice(1), image: assetUrl(S.image), logo: assetUrl('icon-512.png'), address: { '@type': 'PostalAddress', streetAddress: S.streetAddress, addressLocality: S.ward, addressRegion: S.city, addressCountry: 'VN' }, geo: { '@type': 'GeoCoordinates', latitude: S.latitude, longitude: S.longitude }, areaServed: S.areaServed },
    { '@type': 'WebSite', '@id': S.url + '/#website', name: S.name, url: S.url + '/', inLanguage: 'vi', publisher: { '@id': orgId } },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: p.title, description: p.description, inLanguage: 'vi-VN', isPartOf: { '@id': S.url + '/#website' }, about: { '@id': orgId }, dateModified: '__LASTMOD__', ...(p.slug ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) }
  ];
  if (p.slug) g.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: crumbs(p).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: crumbName(c), item: abs(c.slug) })) });
  if (p.slug === COURSE) g.push({ '@type': 'Course', '@id': url + '#course', name: p.h1, description: p.description, url, inLanguage: 'vi', provider: { '@id': orgId } });
  if (p.kind === 'guide' || p.kind === 'lesson' || p.kind === 'role') g.push({ '@type': 'Article', '@id': url + '#article', headline: p.h1, description: p.description, inLanguage: 'vi', image: assetUrl(S.image), dateModified: '__LASTMOD__', author: { '@id': orgId }, publisher: { '@id': orgId }, mainEntityOfPage: { '@id': url + '#webpage' } });
  const faq = faqOf(html);
  if (faq.length) g.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

/* ---------- Khung trang ---------- */
const FONTS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&amp;family=Noto+Serif:wght@400;700&amp;display=swap';
const HASH_REDIRECT = `<script>(function(){var m=${JSON.stringify(ANCHORS)},h=location.hash.slice(1);if(h.indexOf('industrial-')===0&&h!=='industrial-library-real'){location.replace('/cn-'+h.slice(11)+'${SUFFIX}')}else if(m[h]){location.replace('/'+m[h]+'${SUFFIX}')}})();</script>\n`;

function head(p, html, css) {
  const noindex = p.kind === 'lesson' && S.indexDraftLessons === false;
  const type = ['guide', 'lesson', 'role'].includes(p.kind) ? 'article' : 'website';
  const url = abs(p.slug);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="keywords" content="${esc(p.keywords)}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="${esc(S.name)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${assetUrl(S.image)}">
<meta property="og:image:alt" content="Khóa học Tiếng Anh Giao Tiếp dành cho người đi làm tại Biên Hoà">
${type === 'article' ? p.hashtags.split(/\s+/).map(t => `<meta property="article:tag" content="${esc(t.slice(1))}">`).join('\n') + '\n' : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${assetUrl(S.image)}">
<meta name="hashtags" content="${esc(p.hashtags)}">
<meta name="theme-color" content="#0f3d3e">
${p.kind === 'guide' ? '' : '<meta name="color-scheme" content="light dark">\n'}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
${css.map(f => `<link rel="stylesheet" href="${V(f)}">`).join('\n')}
<script type="application/ld+json">${jsonLd(p, html)}</script>
${p.slug ? '' : HASH_REDIRECT}<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${S.gtm}');</script>
<!-- End Google Tag Manager -->
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${S.gtm}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
`;
}
const menu = () => TAB_ORDER.map(P);
const footer = () => `<footer class="site-footer">
<div class="site-footer-inner">
<div class="site-footer-contact">
<div class="site-footer-about">
<p class="site-footer-kicker">LIÊN HỆ &amp; ĐỊA ĐIỂM</p>
<h2>${esc(S.name)}</h2>
<p>Thư viện tự học tiếng Anh miễn phí, mở cho mọi người, không cần đăng ký hoặc đăng nhập.</p>
<address><p><span aria-hidden="true">📍</span> <strong>Địa chỉ:</strong> ${esc(ADDRESS)}</p><p><span aria-hidden="true">☎</span> <strong>${esc(S.contactName)}:</strong> <a href="tel:${S.phoneRaw}">${S.phone}</a></p></address>
<p class="site-footer-links">${['', COURSE, 'lo-trinh', 'tieng-anh-cong-so', 'nganh-nghe', 'doi-song', 'tieng-anh-cong-nghiep', 'bai-hoc-chuyen-sau', 'lien-he'].map(s => `<a href="${href(s)}">${esc(s ? P(s).nav : 'Trang chủ')}</a>`).join(' · ')} · <a href="/sitemap.xml">Sơ đồ trang</a></p>
</div>
<div class="site-footer-map"><h3>Bản đồ đường đi</h3><div class="site-footer-map-frame">${data.map.replace(/title="[^"]*"/, `title="Bản đồ ${esc(S.name)} (chân trang)"`)}</div></div>
</div>
<div class="site-footer-bottom">© ${S.year} ${esc(S.name)}. Thư viện học tập miễn phí.</div>
</div>
</footer>`;
const floating = `<div class="contact-float" aria-label="Liên hệ nhanh">
<a class="contact-float-btn contact-call" href="tel:${S.phoneRaw}" aria-label="Gọi điện đến ${S.phoneRaw}"><span class="contact-float-icon" aria-hidden="true">☎</span><span>Gọi Điện</span></a>
<a class="contact-float-btn contact-zalo" href="https://zalo.me/${S.phoneRaw}" target="_blank" rel="noopener noreferrer" aria-label="Liên hệ qua Zalo"><span class="contact-zalo-mark" aria-hidden="true">Z</span><span>Zalo</span></a>
</div>`;
const banner = `<section id="course-banner" aria-label="Khóa học Tiếng Anh Giao Tiếp dành cho người đi làm"><div class="course-banner-inner"><img src="/course-banner.webp" alt="Khóa học Tiếng Anh Giao Tiếp dành cho người đi làm tại Biên Hoà." width="1281" height="857" fetchpriority="high" decoding="async"></div></section>\n`;

const island = (id, v) => `<script type="application/json" id="${id}">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>\n`;
const WIDE = new Set(['vi-tri-cong-viec', 'tieng-anh-cong-nghiep', 'encyclopedia', 'knowledge-explorer', 'learning-hub', 'phrase-bank']);

function appPage(p, main) {
  const scripts = (p.slug === 'practice-center' ? island('quiz-data', data.quiz) : '') + (p.slug === 'vi-tri-cong-viec' ? island('role-data', data.roles) : '') +
    (p.slug === 'vi-tri-cong-viec' || p.slug === 'tieng-anh-cong-nghiep' ? `<script src="${V('render.js')}"></script>\n` : '') + `<script src="${V('app.js')}"></script>\n`;
  return head(p, main, ['styles.css', 'pages.css']) + `<a class="skip-link" href="#main-content">Bỏ qua điều hướng, đến nội dung chính</a>
${p.slug === '' || p.slug === COURSE ? banner : ''}<header><div class="bar">
<a class="logo" href="/">TIẾNG ANH GIAO TIẾP CHO NGƯỜI ĐI LÀM</a>
<input aria-label="Tra cứu mẫu câu và thuật ngữ" id="q" placeholder="Tìm từ vựng, mẫu câu, email, ngành nghề… (có thể nhập tiếng Việt)" type="search">
</div></header>
<main id="main-content">
<noscript><p class="note">Trang cần JavaScript cho tra cứu, quiz và nghe phát âm. Phần nội dung vẫn đọc được bình thường.</p></noscript>
<div class="wrap" id="top">
<aside><nav aria-label="Mục lục">
<strong>Mục lục</strong>
${menu().map(m => `<a href="${href(m.slug)}"${m.slug === p.slug ? ' aria-current="page"' : m.slug === crumbs(p)[1]?.slug ? ' aria-current="true"' : ''}>${esc(m.nav)}</a>`).join('')}
</nav></aside>
<div class="main-col${WIDE.has(p.slug) ? ' wide' : ''}">
${crumbHtml(p)}
<div id="site-results" class="note" hidden aria-live="polite"></div>
<p class="note" id="none">Không tìm thấy kết quả. Thử từ khóa khác, ví dụ “meeting”, “email” hoặc “CEFR”.</p>
${main}
${tags(p)}
${explore(p)}
</div>
</div>
</main>
${footer()}
${floating}
${scripts}</body>
</html>
`;
}

// Bài theo ngành giữ giao diện riêng của bản cũ
function guidePage(p, main) {
  return head(p, main, ['guide.css']) + `<a class="skip" href="#content">Bỏ qua điều hướng</a><header><a href="/">TIẾNG ANH GIAO TIẾP CHO NGƯỜI ĐI LÀM</a></header>
<nav class="guide-menu" aria-label="Mục lục">${['', COURSE, 'tieng-anh-cong-so', 'bai-hoc-chuyen-sau', 'vi-tri-cong-viec', 'tieng-anh-cong-nghiep', 'phrase-bank', 'lien-he'].map(s => `<a href="${href(s)}">${esc(s ? P(s).nav : 'Trang chủ')}</a>`).join('')}</nav>
<main id="content">
${crumbHtml(p)}
${main}
${tags(p)}
${explore(p)}
</main>
${footer()}
${floating}
<script src="${V('app.js')}"></script>
</body>
</html>
`;
}

/* ---------- Xuất file ---------- */
// Đổi mọi href viết tay (trong .tpl và trong file này) sang URL mới; URL đã đổi thì giữ nguyên.
const linkify = h => h.replace(/href="\/([\w-]+)([?#][^"]*)?"/g, (m, s, tail = '') => pages.has(s) ? `href="${href(s)}${tail}"` : m);
const old = fs.existsSync(path.join(ROOT, 'build-manifest.json')) ? readJson('build-manifest.json') : {};
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
const manifest = {}, search = [];
for (const p of pages.values()) {
  const main = p.kind === 'guide' ? relink(p.body).replace('<!--H1-->', `<h1>${esc(p.h1)}</h1>`) : body(p);
  // lastmod chỉ đổi khi tiêu đề/mô tả/nội dung chính đổi (không tính menu, chân trang, mã phiên bản CSS)
  const hash = sha([p.title, p.description, p.keywords, p.hashtags, p.h1, main].join('\n'));
  const file = fileOf(p.slug);
  const lastmod = old[file]?.hash === hash ? old[file].lastmod : today;
  manifest[file] = { hash, lastmod };
  write(file, linkify((p.kind === 'guide' ? guidePage : appPage)(p, main)).replace(/"__LASTMOD__"/g, `"${lastmod}"`));
  search.push({ u: href(p.slug), t: p.h1, x: strip(main).slice(0, 2500) });
}
for (const f of Object.keys(old)) if (!manifest[f] && /^[\w-]+\.html$/.test(f)) fs.rmSync(path.join(ROOT, f), { force: true });
write('build-manifest.json', JSON.stringify(manifest, null, 1) + '\n');
write('search-index.json', JSON.stringify(search) + '\n');

const indexed = [...pages.values()].filter(p => !(p.kind === 'lesson' && S.indexDraftLessons === false));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map(p => `  <url><loc>${abs(p.slug)}</loc><lastmod>${manifest[fileOf(p.slug)].lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${S.url}/sitemap.xml\n`);
const sec = (t, list) => `## ${t}\n${list.map(p => `- [${p.h1}](${abs(p.slug)}): ${p.description}`).join('\n')}\n`;
write('llms.txt', `# ${S.name}

> Khóa học tiếng Anh giao tiếp cho người đi làm và thư viện tự học miễn phí tại khu vực Biên Hoà.

- Địa chỉ: ${ADDRESS}
- Điện thoại/Zalo ${S.contactName}: ${S.phone}
- Lưu ý: 100 chuyên mục tiếng Anh công nghiệp đang là bản thảo chờ thẩm định.

${sec('Trang chính', menu())}
${sec('Bài học theo ngành', guideT.map(g => P(g.id)))}
${sec('Mẫu câu công sở', office)}
${sec('Mẫu câu theo ngành nghề', jobs)}
${sec('Giao tiếp đời sống', life)}
${sec('Vị trí công việc', roles)}
${sec('Tiếng Anh công nghiệp', [...domains, ...lessonPages])}`);
// URL cũ → URL mới
write('_redirects', [...pages.keys()].filter(Boolean).flatMap(s => [s, `${s}.html`, `${s}/`].map(old => `/${old} ${href(s)} 301`)).join('\n') + '\n');
const PRIVATE = ['/*.md', '/*.mjs', '/*.sql', '/*.tpl', '/seo.config.json', '/data.json', '/build-manifest.json', '/search-index.json', '/industrial_lessons.json'];
write('_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; frame-src https://www.google.com https://www.googletagmanager.com; connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; base-uri 'self'; form-action 'none'; object-src 'none'

${PRIVATE.map(f => `${f}\n  X-Robots-Tag: noindex`).join('\n\n')}

/*.webp
  Cache-Control: public, max-age=604800

/*.png
  Cache-Control: public, max-age=604800

/*.svg
  Cache-Control: public, max-age=604800
`);
console.log(`Đã dựng ${pages.size} trang.`);
