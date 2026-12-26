# Tiếng Anh Giao Tiếp Cho Người Đi Làm

Website tĩnh nhiều trang cho Cloudflare Pages. Mỗi file `.html` ở thư mục gốc chạy tại URL cùng tên (bỏ `.html`). Mọi trang trừ trang chủ có đuôi `-anh-tieng-giao-tiep-cho-nguoi-di-lam` (khai báo `SUFFIX` trong `render.js`). Trong `seo.config.json` và file `.tpl` vẫn dùng tên ngắn, build tự thêm đuôi.

## Sửa SEO ở đâu
Chỉ một tệp: `seo.config.json`.
- `site`: tên, địa chỉ, SĐT, tên miền, mã GTM.
- `pages`: tiêu đề (≤60), mô tả (120–158), keywords, hashtags, H1, tên trên menu của từng tab và bài. Khóa `""` là trang chủ.
- `templates`: mẫu cho trang tự tạo (vị trí, ngành, chủ đề, bài công nghiệp). Muốn viết riêng một trang: thêm `"ten-trang": { "title": "..." }` vào `pages`.
- `site.indexDraftLessons`: đổi thành `false` để 100 bài bản thảo không bị Google lập chỉ mục.

Sửa xong thì đẩy lên GitHub; Actions tự build. Chạy tay: `node build.mjs && node check.mjs`.

## Sửa nội dung
| Tệp | Nội dung |
|---|---|
| `content-tabs.tpl` | Các tab |
| `content-guides.tpl` | 10 bài theo ngành |
| `data.json` | Mẫu câu theo ngành/đời sống, vị trí, quiz, IPA, bản đồ |
| `industrial_lessons.json` | 100 bài công nghiệp |
| `build.mjs` | Khung trang, nội dung trang chủ, khóa học, liên hệ |

Không sửa trực tiếp các tệp `.html` (trừ `404.html`): lần build sau sẽ ghi đè.

## Thêm tab mới
1. Thêm vào `content-tabs.tpl`:
   ```
   <template data-id="lich-hoc">
   <p>Nội dung...</p>
   </template>
   ```
2. Thêm vào `pages` trong `seo.config.json` mục `"lich-hoc"` đủ 6 trường: `nav`, `title`, `description`, `keywords`, `hashtags`, `h1`.

Tab tự vào menu và sitemap. H1 lấy từ cấu hình, nên nội dung chỉ dùng từ `<h2>` trở xuống.

## Thêm bài viết mới
Tương tự, nhưng thêm vào `content-guides.tpl`, có `data-name` và dòng `<!--H1-->` ở chỗ đặt tiêu đề:
```
<template data-id="viet-email-xin-nghi" data-name="Viết email xin nghỉ">
<!--H1-->
<p>Nội dung...</p>
</template>
```
Bài tự vào trang "Bài học theo ngành", trang chủ và sitemap.

Đổi tên đường dẫn của trang đã có trên Google thì phải thêm chuyển hướng 301 (xem chỗ ghi `_redirects` trong `build.mjs`).

## Ghi chú
- `_redirects`, `_headers`, `robots.txt`, `sitemap.xml`, `llms.txt`, `search-index.json`, `build-manifest.json` do build sinh ra.
- Không xóa `build-manifest.json`: nó giữ ngày `lastmod`.
- `schema.sql`, `seed_industrial.sql` và các báo cáo `.md` cũ không được website sử dụng.
