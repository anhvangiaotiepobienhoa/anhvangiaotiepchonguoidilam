# Báo cáo nâng cấp SEO và nội dung

## Phạm vi đã thực hiện

1. Tạo 10 trang học chuyên sâu có URL riêng theo chủ đề: sản xuất; QC/QA; bảo trì kỹ thuật; kho vận/logistics; xuất nhập khẩu; kế toán/tài chính; nhân sự; kinh doanh/bán hàng; IT/công nghệ; giao tiếp công sở.
2. Mỗi trang có tiêu đề và mô tả tìm kiếm riêng, canonical, Open Graph, Twitter Card, cấu trúc dữ liệu WebPage + BreadcrumbList + FAQPage, một H1, nội dung song ngữ, bảng từ vựng, câu mẫu có audio, hội thoại, lỗi thường gặp, FAQ và liên kết nội bộ.
3. Bổ sung cụm liên kết 10 bài học vào trang chủ, điều hướng và sitemap để người học và crawler tìm thấy trang chuyên sâu.
4. Cập nhật robots.txt và sitemap.xml (11 URL gồm trang chủ và 10 trang học).
5. Cải thiện metadata trang chủ, preload ảnh banner và địa chỉ trong dữ liệu có cấu trúc.
6. Cải thiện thông báo lỗi tải thư viện công nghiệp; dùng URL JSON cùng origin và cung cấp nút tải lại khi lỗi.
7. Giữ nút Gọi điện/Zalo trên trang chủ và thêm trên cả 10 trang học chuyên sâu.
8. Giữ nguyên mô hình học miễn phí, không cần đăng ký/đăng nhập; không thêm paywall hay form bán khóa học.

## Kiểm tra kỹ thuật đã chạy trên gói nguồn

- sitemap.xml parse thành công và có 11 URL.
- robots.txt có khai báo sitemap.
- industrial_lessons.json parse thành công, có 100 bản ghi, mỗi bản ghi có 10 thành tố.
- 11 tệp HTML có title, meta description, canonical và đúng một H1.
- JSON-LD trên các trang parse thành công.
- Không phát hiện liên kết nội bộ cục bộ bị thiếu trong các trang được tạo.
- Các khối JavaScript nội tuyến vượt qua `node --check`.
- Máy chủ HTTP cục bộ trả mã 200 cho trang chủ, sitemap, robots, JSON và các trang học thử nghiệm.

## Giới hạn và việc cần làm sau khi triển khai

- Gói này chưa được tải lên GitHub hoặc deploy lên Cloudflare Pages từ phiên làm việc này.
- Chưa chạy Lighthouse/PageSpeed trên môi trường production, chưa kiểm tra Search Console, index coverage, Core Web Vitals hoặc rich results thực tế.
- Sitemap chỉ giúp công cụ tìm kiếm khám phá URL, không bảo đảm Google lập chỉ mục hay xếp hạng.
- 100 bài Industrial trong JSON vẫn được đánh dấu bản thảo chờ giáo viên/chuyên gia rà soát; không tự ý đổi trạng thái thành đã kiểm duyệt.
- Các trang chuyên sâu là nội dung học ngôn ngữ tham khảo, không thay thế SOP, tiêu chuẩn kỹ thuật, quy định an toàn, kế toán, thuế, pháp lý hoặc quy trình doanh nghiệp.

## Cách triển khai

Giải nén ZIP, tải **toàn bộ nội dung bên trong thư mục `anhvangiaotiepchonguoidilam-main`** lên thư mục gốc repository GitHub và cho Cloudflare Pages deploy lại. Giữ nguyên 10 thư mục `tieng-anh-*/` cùng `index.html`, `industrial_lessons.json`, `sitemap.xml`, `robots.txt` và `_headers`. Framework preset: None; build command để trống; output directory `/`.
