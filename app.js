/* Chức năng tương tác. Mỗi khối tự thoát nếu trang không có phần tử tương ứng. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const R = window.Render;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normalize = v => String(v || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const STORE = { tasks: 'tagbh_tasks_v1', saved: 'tagbh_saved_v1' };
  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (e) { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const savedItems = () => { const i = read(STORE.saved, []); return Array.isArray(i) ? i : []; };
  const json = id => { const el = $(id); return el ? JSON.parse(el.textContent) : null; };

  function speak(text) {
    if (!('speechSynthesis' in window)) { alert('Thiết bị/trình duyệt chưa hỗ trợ đọc văn bản (Speech Synthesis).'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => /^en-US/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }

  function renderSaved() {
    const items = savedItems();
    document.querySelectorAll('[data-save]').forEach(b => {
      const yes = items.some(x => x.text === b.dataset.save);
      b.classList.toggle('saved', yes); b.textContent = yes ? '✓ Đã lưu' : '☆ Lưu câu';
    });
    const box = $('saved-list');
    if (box) box.innerHTML = items.length ? items.map(x => `<div class="saved-item"><strong>${esc(x.text)}</strong><br><span>${esc(x.meaning)}</span><br><button class="sound" type="button" data-speak="${esc(x.text)}">🔊 Nghe</button></div>`).join('') : '<p class="small-muted">Bạn chưa lưu câu nào.</p>';
  }

  const q = $('q');
  document.addEventListener('click', e => {
    const sound = e.target.closest('[data-speak]');
    if (sound) { speak(sound.dataset.speak); return; }
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(copy.dataset.copy).then(() => { copy.textContent = 'Đã sao chép'; }).catch(() => { copy.textContent = 'Không sao chép được'; });
      return;
    }
    const s = e.target.closest('[data-search]');
    if (s && q) { q.value = s.dataset.search; q.dispatchEvent(new Event('input')); q.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const save = e.target.closest('[data-save]');
    if (save) {
      let items = savedItems(); const key = save.dataset.save;
      items = items.some(x => x.text === key) ? items.filter(x => x.text !== key) : items.concat({ text: key, meaning: save.dataset.meaning });
      write(STORE.saved, items); renderSaved();
    }
  });
  renderSaved();
  $('clear-saved')?.addEventListener('click', () => { write(STORE.saved, []); renderSaved(); });

  // Tiến độ học
  const checks = [...document.querySelectorAll('[data-task]')];
  if (checks.length && $('progress-fill')) {
    const st = read(STORE.tasks, {}); const tasks = st && typeof st === 'object' && !Array.isArray(st) ? st : {};
    const update = () => {
      let done = 0; checks.forEach(c => { c.checked = !!tasks[c.dataset.task]; if (c.checked) done++; });
      const pct = Math.round(done / checks.length * 100);
      $('progress-fill').style.width = pct + '%';
      $('progress-label').textContent = `${done}/${checks.length} hoạt động hoàn thành · ${pct}%`;
    };
    checks.forEach(c => c.addEventListener('change', () => { tasks[c.dataset.task] = c.checked; write(STORE.tasks, tasks); update(); }));
    update();
  }

  // Mục đang xem luôn hiện trong thanh menu cuộn ngang trên điện thoại
  const cur = document.querySelector('aside [aria-current]');
  if (cur && cur.parentElement.scrollWidth > cur.parentElement.clientWidth) cur.parentElement.scrollLeft = cur.offsetLeft - 16;

  // Tra cứu: lọc nội dung trang hiện tại (như cũ) và tìm trên toàn website
  if (q && $('none')) {
    let index = null, loading = null;
    const results = $('site-results');
    const load = () => loading || (loading = fetch('/search-index.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { index = d; }).catch(() => { index = []; loading = null; }));
    const apply = () => {
      const raw = q.value.trim(), needle = normalize(raw);
      let matches = 0;
      document.querySelectorAll('.f').forEach(el => {
        const hit = !needle || normalize(el.textContent).includes(needle);
        el.classList.toggle('hide', !hit);
        if (hit && !el.querySelector('.f')) matches++;
      });
      document.querySelectorAll('dt.f').forEach(dt => {
        const dd = dt.nextElementSibling;
        if (dd && dd.tagName === 'DD') {
          const hit = !needle || normalize(dt.textContent + ' ' + dd.textContent).includes(needle);
          dt.classList.toggle('hide', !hit); dd.classList.toggle('hide', !hit);
        }
      });
      const found = needle.length > 1 && index ? index.filter(p => normalize(p.t + ' ' + p.x).includes(needle)) : [];
      results.hidden = !found.length;
      results.innerHTML = found.length ? `<strong>Trên toàn website: ${found.length} trang${found.length > 8 ? ' (hiện 8 trang đầu)' : ''}</strong><ul>${found.slice(0, 8).map(p => `<li><a href="${esc(p.u)}">${esc(p.t)}</a></li>`).join('')}</ul>` : '';
      $('none').style.display = needle && matches === 0 && !found.length && index ? 'block' : 'none';
    };
    q.addEventListener('input', () => { apply(); if (!index) load().then(apply); });
  }

  // Quiz
  const quiz = json('quiz-data');
  if (quiz && $('quiz-options')) {
    let qi = 0, score = 0, answered = false, finished = false;
    const question = $('quiz-question'), options = $('quiz-options'), feedback = $('quiz-feedback'), next = $('quiz-next'), progress = $('quiz-progress');
    const show = () => {
      const x = quiz[qi]; answered = false; progress.textContent = `Câu ${qi + 1} / ${quiz.length}`;
      question.textContent = x.q; feedback.textContent = ''; next.disabled = true;
      next.textContent = qi === quiz.length - 1 ? 'Xem kết quả / Results' : 'Câu tiếp theo / Next';
      options.innerHTML = x.o.map((v, i) => `<button type="button" class="quiz-option" data-answer="${i}">${esc(v)}</button>`).join('');
    };
    options.addEventListener('click', e => {
      const b = e.target.closest('[data-answer]'); if (!b || answered) return; answered = true;
      const x = quiz[qi], a = Number(b.dataset.answer);
      options.querySelectorAll('button').forEach((el, i) => { el.disabled = true; if (i === x.a) el.classList.add('correct'); else if (i === a) el.classList.add('wrong'); });
      if (a === x.a) score++;
      feedback.textContent = (a === x.a ? 'Chính xác! ' : 'Chưa chính xác. ') + x.why; next.disabled = false;
    });
    next.addEventListener('click', () => {
      if (finished) { finished = false; qi = 0; score = 0; show(); return; }
      if (qi < quiz.length - 1) { qi++; show(); return; }
      finished = true; question.textContent = `Bạn đạt ${score}/${quiz.length} điểm.`; progress.textContent = 'Hoàn thành / Completed';
      options.innerHTML = ''; feedback.textContent = score >= 4 ? 'Rất tốt! Hãy tiếp tục luyện tập.' : 'Hãy ôn lại các mẫu câu rồi thử lại nhé.';
      next.textContent = 'Làm lại / Try again';
    });
    show();
  }

  // Vị trí công việc (danh sách đã được prerender)
  const DATA = json('role-data');
  if (DATA && $('role-list')) {
    const list = $('role-list'), detail = $('role-detail'), search = $('role-search'), group = $('role-group');
    let active = 0;
    const show = i => {
      if (!DATA[i]) return; active = i;
      list.querySelectorAll('[data-role]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.role) === i ? 'true' : 'false'));
      detail.innerHTML = R.role(DATA[i], { h: 4, title: true });
    };
    const render = () => {
      const t = search.value.trim().toLocaleLowerCase('vi'), g = group.value;
      const found = DATA.map((x, i) => ({ x, i })).filter(({ x }) => (!g || x[0] === g) && (!t || x.join(' ').toLocaleLowerCase('vi').includes(t)));
      list.innerHTML = found.length ? found.map(({ x, i }) => `<a href="${R.url(R.roleSlug(x))}" class="role-choice" data-role="${i}" aria-pressed="${i === active}"><strong>${esc(x[1])}</strong><small>${esc(x[0])}</small></a>`).join('') : '<p>Không tìm thấy vị trí. Hãy thử từ khóa khác.</p>';
      if (found.length) show(found.some(z => z.i === active) ? active : found[0].i);
    };
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-role]');
      if (b && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); show(Number(b.dataset.role)); }
    });
    search.addEventListener('input', render); group.addEventListener('change', render);
  }

  // Thư viện công nghiệp
  const irList = $('ir-list');
  if (irList) {
    const detail = $('ir-detail'), search = $('ir-search'), domain = $('ir-domain'), count = $('ir-count');
    let lessons = [], activeIndex = 0;
    const fail = () => {
      count.textContent = 'Chưa tải được dữ liệu bài học.';
      const p = document.createElement('div'); p.className = 'ir-load-error';
      p.innerHTML = '<p>Chưa thể tải dữ liệu thư viện. Hãy kiểm tra kết nối và thử lại.</p><button type="button">Tải lại thư viện</button>';
      p.querySelector('button').addEventListener('click', () => location.reload());
      irList.prepend(p);
    };
    const select = i => {
      if (!lessons[i]) return; activeIndex = i;
      irList.querySelectorAll('.ir-topic').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.i) === i ? 'true' : 'false'));
      detail.innerHTML = R.lesson(lessons[i], { h: 4, title: true });
    };
    const searchText = it => [it.title, it.domain, it.language_level, it.level, it.source_note, ...(it.elements || []).flatMap(e => [e.title, e.content_vi, e.note_vi, e.question_en, e.answer, ...(e.items || []).flatMap(v => Object.values(v)), ...(e.checklist_vi || [])])].filter(Boolean).join(' ');
    const render = () => {
      const t = normalize(search.value.trim()), d = domain.value;
      const found = lessons.map((x, i) => ({ x, i })).filter(({ x }) => (!d || x.domain === d) && (!t || normalize(searchText(x)).includes(t)));
      count.textContent = `${found.length} / ${lessons.length} chuyên mục`;
      irList.innerHTML = found.map(({ x, i }) => `<a href="${R.url('cn-' + R.slug(x.title))}" class="ir-topic" data-i="${i}" aria-pressed="${i === activeIndex}"><small>${esc(x.domain)}</small><strong>${esc(x.title)}</strong><span class="ir-draft">Bản thảo · chờ thẩm định</span></a>`).join('') || '<p>Không tìm thấy chủ đề phù hợp.</p>';
      if (found.length) { if (!found.some(z => z.i === activeIndex)) select(found[0].i); }
      else { activeIndex = -1; detail.innerHTML = '<h3>Không tìm thấy chuyên mục</h3><p>Thử từ khóa khác hoặc chọn lại nhóm chuyên môn.</p>'; }
    };
    fetch('/industrial_lessons.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => {
      lessons = (Array.isArray(d) ? d : []).filter(x => x && typeof x.title === 'string' && Array.isArray(x.elements));
      if (!lessons.length) return fail();
      irList.addEventListener('click', e => {
        const b = e.target.closest('[data-i]');
        if (b && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); select(Number(b.dataset.i)); }
      });
      search.addEventListener('input', render); domain.addEventListener('change', render);
      if (search.value || domain.value) render();
    }).catch(err => { console.warn('Industrial lessons could not be loaded:', err); fail(); });
  }
})();
