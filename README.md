# Tiếng Anh Giao Tiếp Biên Hòa

Website tĩnh (HTML/CSS/JS thuần), không cần backend, không cần bước build.

## Cấu trúc
- `index.html` — toàn bộ trang (CSS và JS nội tuyến).
- `industrial_lessons.json` — dữ liệu 100 bài tiếng Anh công nghiệp (đang là bản thảo chờ thẩm định). Trang tải file này bằng `fetch`, nên phải chạy qua HTTP.
- `assets/` — logo/favicon, icon PWA, banner khóa học.
- `robots.txt`, `sitemap.xml`, `_headers`, `manifest.webmanifest`, `404.html` — cấu hình SEO, bảo mật, cache.
- `dev-docs/` — tài liệu và mã cũ của người phát triển (SQL, app.js/styles.css cũ, báo cáo rà soát). Không dùng trên trang, bị chặn index.

## Chạy thử trên máy
Không mở trực tiếp bằng file:// (trình duyệt chặn `fetch`). Chạy:

    python3 -m http.server 8000

rồi mở http://localhost:8000

## Triển khai Cloudflare Pages
Framework preset: None. Build command: để trống. Build output directory: `/`.

## Sửa nội dung Industrial
Sửa `industrial_lessons.json` (mỗi bài có `review_status`). Chỉ đổi sang `published` sau khi giáo viên/chuyên gia nhà máy đã duyệt.

## Lưu ý
- Audio là giọng đọc tổng hợp của trình duyệt, không phải bản thu người bản ngữ.
- IPA mang tính tham khảo, cần giáo viên đối chiếu trước khi xuất bản chính thức.
- Tiến độ học và câu đã lưu nằm trong localStorage của trình duyệt, không đồng bộ giữa thiết bị.
- Trước khi dùng Cloudflare Web Analytics: bật trong dashboard Pages (CSP trong `_headers` đã cho phép).
