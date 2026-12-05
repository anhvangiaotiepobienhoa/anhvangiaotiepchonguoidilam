TIẾNG ANH GIAO TIẾP BIÊN HÒA – GÓI NÂNG CẤP

CẤU TRÚC GÓI
- index.html: website đã tích hợp banner, 2 nút liên hệ cố định và thư viện Industrial.
- assets/course-banner.png: banner do chủ website cung cấp.
- data/industrial_lessons.json: 100 bài học Industrial, mỗi bài có 10 thành tố học tập.
- supabase/schema.sql: tạo bảng, phân quyền RLS và 100 thư viện ở trạng thái draft.
- supabase/seed_industrial.sql: nạp 100 bài học vào Supabase ở trạng thái chờ thẩm định.
- supabase-config.js.example: mẫu cấu hình kết nối Supabase.

CHẠY THỬ
Mở website qua local web server hoặc triển khai toàn bộ nội dung thư mục này lên Cloudflare Pages/GitHub Pages.
Không chỉ tải riêng index.html: cần giữ nguyên thư mục assets/ và data/.

KẾT NỐI SUPABASE
1. Tạo project Supabase.
2. Mở SQL Editor, chạy supabase/schema.sql.
3. Chạy supabase/seed_industrial.sql.
4. Sao chép supabase-config.js.example thành supabase-config.js.
5. Điền Project URL và anon/public key.
6. Phân quyền admin/editor/reviewer cho user trong bảng user_roles bằng tài khoản quản trị đáng tin cậy.
7. Chỉ chuyển review_status='published' sau khi giáo viên và chuyên gia nhà máy kiểm tra nội dung.
8. Không đưa service_role key vào website.

LƯU Ý NỘI DUNG
100 bài học là bản thảo biên soạn mới, hướng đến tình huống nhà máy tại Đồng Nai. Các thuật ngữ/IPA là tham khảo, cần giáo viên và chuyên gia quy trình rà soát. Các ví dụ không thay thế SOP, hướng dẫn an toàn, tiêu chuẩn pháp lý hay quy trình doanh nghiệp.
Nút gọi: tel:+84903774745
Nút Zalo: https://zalo.me/0903774745
