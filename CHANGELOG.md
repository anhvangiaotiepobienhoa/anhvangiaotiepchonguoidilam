# Nhật ký thay đổi — 2026-12-14

- Gỡ khối "mega-industrial" trùng lặp (sinh 10.000 mục con giả, mỗi mục chỉ là tiêu đề rỗng). Chỉ giữ thư viện Industrial thật đọc từ `industrial_lessons.json`.
- Bản đồ nội dung 15.000 vị trí: đổi tên "bản đồ/lộ trình biên soạn", mỗi ô ghi rõ "Đang biên soạn", bỏ nút nghe câu mẫu giả.
- Cấu trúc HTML: một thẻ `<main>` bao toàn bộ nội dung; footer đưa xuống cuối trang; thêm `<noscript>`.
- Hiệu năng: index.html từ ~536 KB xuống ~98 KB (bỏ JSON nhúng 330 KB, banner base64 ra file `assets/course-banner.webp`); JSON dữ liệu được minify.
- SEO: Schema.org (WebSite + LanguageSchool + FAQPage khớp nội dung hiển thị), og:image, og:locale, twitter:card, sitemap cập nhật.
- PWA/icon: sửa manifest (trước đây trỏ tới file không tồn tại), thêm favicon SVG và icon 192/512, liên kết manifest.
- Bảo mật/cache: `_headers` (CSP, nosniff, cache dài cho assets).
- Dọn thư mục gốc: file SQL/mã cũ/báo cáo chuyển vào `dev-docs/` (chặn index).
- 404.html có noindex và favicon.
- Mục lục: thêm "Tiếng Anh công nghiệp", "Liên hệ & bản đồ".

Chưa làm (cần người chuyên môn): thẩm định 100 bài Industrial, phân tầng độ khó theo từng bài, kiểm chứng IPA, thu âm giọng thật, địa chỉ/giờ mở cửa chính xác cho schema.
