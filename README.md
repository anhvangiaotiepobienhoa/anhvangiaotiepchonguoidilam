# Tiếng Anh Giao Tiếp Biên Hòa — thư viện tự học miễn phí

Website tĩnh HTML/CSS/JavaScript, không cần tài khoản, không cần đăng nhập, không có backend và không cần bước build. Người học có thể mở trang và học ngay.

## Cấu trúc
- `index.html`: trang học, điều hướng, bài học, công cụ luyện tập và dữ liệu vị trí công việc.
- `industrial_lessons.json`: 100 chuyên mục tiếng Anh công nghiệp; hiện vẫn được đánh dấu bản thảo chờ giáo viên/chuyên gia rà soát.
- `course-banner.png`, `course-banner.webp`, icon và favicon: tài nguyên hiển thị.
- `robots.txt`, `sitemap.xml`, `_headers`, `manifest.webmanifest`, `404.html`: cấu hình triển khai.
- `app.js`, `styles.css`, `schema.sql`, `seed_industrial.sql`: tài liệu/mã nguồn cũ không được trang chính tải trực tiếp.

## Chạy thử
Không mở `index.html` trực tiếp bằng `file://` nếu muốn tải dữ liệu JSON. Chạy `python3 -m http.server 8000`, sau đó mở `http://localhost:8000`.

## Triển khai Cloudflare Pages
Framework preset: None. Build command: để trống. Build output directory: `/`. Tải nội dung thư mục này lên thư mục gốc của repository. Giữ `index.html` và `industrial_lessons.json` cùng cấp.

## Tính năng học tập
- Tìm kiếm nội dung, lộ trình A1–C1, mẫu câu song ngữ và audio bằng giọng đọc trình duyệt.
- Bộ lọc học theo ngành và 25 vị trí công việc; có từ vựng, câu mẫu, sao chép và luyện nói.
- Tiến độ học và câu đã lưu sử dụng Local Storage của trình duyệt, không đồng bộ giữa thiết bị và không gửi lên máy chủ.
- Không có form đăng ký, đăng nhập hoặc paywall.

## Lưu ý học liệu
- Âm thanh là giọng đọc tổng hợp có sẵn trên thiết bị, không phải bản thu người bản ngữ.
- IPA là tham khảo, cần giáo viên đối chiếu.
- 100 bài Industrial đang ở trạng thái bản thảo chờ thẩm định; không tự đổi sang `published`. Nội dung không thay thế SOP, quy định an toàn hoặc quy trình được doanh nghiệp phê duyệt.


## Bản nâng cấp SEO nội dung
- Thêm 10 trang học chuyên sâu theo ngành nghề/vị trí dưới các thư mục URL riêng, có title, description, canonical, Open Graph, BreadcrumbList và FAQ schema riêng.
- Mỗi trang có từ vựng, mẫu câu song ngữ, hội thoại, lỗi thường gặp, FAQ và kế hoạch tự học; có liên kết nội bộ qua lại và về trang chủ.
- `sitemap.xml` đã liệt kê trang chủ và 10 trang học chuyên sâu; `robots.txt` trỏ đúng sitemap.
- Trang chủ có cụm liên kết bài học theo ngành để người học và công cụ tìm kiếm dễ khám phá.
- Thư viện công nghiệp dùng URL JSON cùng origin và có thông báo/nút thử tải lại khi lỗi.

Triển khai: tải toàn bộ nội dung bên trong thư mục dự án lên thư mục gốc repository GitHub. Giữ nguyên các thư mục `tieng-anh-*/index.html`; Cloudflare Pages sẽ phục vụ URL dạng `/tieng-anh-san-xuat/`. Không cần build command.
