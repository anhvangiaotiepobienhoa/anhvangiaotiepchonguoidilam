/* Hàm dựng HTML dùng chung: build.mjs (prerender) và trình duyệt (khi người dùng bấm chọn). */
(function (root) {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const roleSlug = r => 'vi-tri-' + slug(r[1].split('·')[0]);
  // Đuôi URL của mọi trang (trừ trang chủ). Đổi ở đây thì phải build lại và giữ chuyển hướng 301.
  const SUFFIX = '-anh-tieng-giao-tiep-cho-nguoi-di-lam';
  const url = s => s ? '/' + s + SUFFIX : '/';

  // x = [nhóm, chức danh, mô tả, từ vựng, câu mẫu]; h = cấp tiêu đề con
  function role(x, opt) {
    const h = opt.h;
    const head = opt.title ? `<p class="eyebrow">${esc(x[0])}</p><h3>${esc(x[1])}</h3>` : `<p class="eyebrow">${esc(x[0])}</p>`;
    return `${head}<p>${esc(x[2])}</p><h${h}>Từ vựng trọng tâm</h${h}><p>${x[3].map(v => `<span class="role-chip">${esc(v)}</span>`).join(' ')}</p><h${h}>Mẫu câu giao tiếp tại nơi làm việc</h${h}>${x[4].map(v => `<div class="role-phrase"><strong lang="en">${esc(v[0])}</strong><em>${esc(v[1])}</em><button type="button" data-speak="${esc(v[0])}">▶ Nghe câu</button><button type="button" data-copy="${esc(v[0])}">Sao chép</button></div>`).join('')}<h${h}>Bài luyện nói 1 phút</h${h}><p>Hãy giới thiệu nhiệm vụ của bạn, nêu một việc đang xử lý, một vấn đề thường gặp và bước tiếp theo. Dùng ít nhất hai từ vựng ở trên.</p><p class="small-muted">Gợi ý mở đầu: “My main responsibility is… / At the moment, I am working on… / The main challenge is…”</p>${opt.title ? `<p><a href="${url(roleSlug(x))}">Mở trang riêng của vị trí này</a></p>` : ''}`;
  }

  function lesson(item, opt) {
    const h = opt.h;
    const elems = Array.isArray(item.elements) ? item.elements : [];
    const status = item.review_status === 'published' ? 'ĐÃ KIỂM DUYỆT / PUBLISHED' : 'BẢN THẢO · CHỜ THẨM ĐỊNH';
    let out = `<span class="ir-status">${status}</span>${opt.title ? `<h3>${esc(item.title)}</h3>` : ''}<p><b>Nhóm:</b> ${esc(item.domain)} · <b>Trình độ:</b> ${esc(item.language_level || item.level || 'Chưa xác định')}</p>`;
    elems.forEach((e, i) => {
      out += `<section class="ir-element"><h${h}>${i + 1}. ${esc(e.title)}</h${h}>`;
      if (e.content_vi) out += `<p class="ir-vi">${esc(e.content_vi)}</p>`;
      if (e.note_vi) out += `<p class="ir-vi">${esc(e.note_vi)}</p>`;
      if (Array.isArray(e.items) && e.items.length) {
        if (e.type === 'vocabulary' || e.type === 'ipa') {
          out += '<div class="tw"><table class="ir-vocab"><tbody>' + e.items.map(v => `<tr><td><b>${esc(v.term || v.en || '')}</b></td><td>${esc(v.ipa_us || v.ipa || '')}</td><td class="ir-vi">${esc(v.meaning_vi || v.vi || '')}</td></tr>`).join('') + '</tbody></table></div>';
        } else {
          out += e.items.map(v => `<p>${v.en ? `<span class="ir-en" lang="en">${esc(v.en)}</span><br>` : ''}${v.ipa_note ? `<small>${esc(v.ipa_note)}</small><br>` : ''}${v.vi ? `<span class="ir-vi">${esc(v.vi)}</span>` : ''}${v.wrong ? `<span>✗ ${esc(v.wrong)}</span><br><b>✓ ${esc(v.correct)}</b><br><small>${esc(v.explanation_vi)}</small>` : ''}</p>`).join('');
        }
      }
      if (e.question_en) out += `<p><b>${esc(e.question_en)}</b></p><p class="ir-answer">${esc(e.answer || '')}</p>`;
      if (Array.isArray(e.checklist_vi)) out += '<ul>' + e.checklist_vi.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
      if (e.type === 'sentence_patterns' || e.type === 'bilingual_examples') {
        const spoken = (e.items || []).map(v => v.en).filter(Boolean).join('. ');
        if (spoken) out += `<button type="button" class="ir-audio" data-speak="${esc(spoken)}">▶ Nghe tiếng Anh</button>`;
      }
      out += '</section>';
    });
    out += `<p class="industrial-real-note">${esc(item.source_note || 'Tài liệu học tập cần đối chiếu với quy trình nội bộ.')}</p>`;
    if (opt.title) out += `<p><a href="${url('cn-' + slug(item.title))}">Mở trang riêng của chuyên mục này</a></p>`;
    return out;
  }

  root.Render = { esc, slug, roleSlug, SUFFIX, url, role, lesson };
})(globalThis);
