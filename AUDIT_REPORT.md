# Báo cáo rà soát mã nguồn – Tiếng Anh Giao Tiếp Biên Hòa

## Phạm vi kiểm tra
- `index.html`: HTML/CSS/JavaScript và dữ liệu Industrial được nhúng.
- `industrial_lessons.json`: dữ liệu nguồn có thể biên tập.
- `robots.txt`, `sitemap.xml`, `README.txt` và các tệp cấu hình/schema đi kèm.

## Kết quả xác minh trực tiếp
- `industrial_lessons.json` là JSON hợp lệ, có 100 bản ghi.
- Có 10 nhóm chuyên môn, mỗi nhóm 10 chủ đề.
- Mỗi chủ đề có 10 thành tố học tập.
- Cả 100 bản ghi đều mang `review_status: draft_for_teacher_review`.
- HTML có 54 ID và không phát hiện ID trùng.
- Các đường dẫn asset cục bộ đang được tham chiếu trong HTML không bị thiếu; `robots.txt` và `sitemap.xml` có mặt ở thư mục gốc.
- Sáu khối JavaScript thực thi nội tuyến đã được trích xuất và kiểm tra bằng `node --check`; tất cả đều qua cú pháp. Khối JSON-LD và khối dữ liệu JSON không phải JavaScript thực thi nên không tính vào phép thử này.
- Dữ liệu bài học được nhúng trong `index.html`. Đường dẫn dự phòng được chuẩn hóa về `industrial_lessons.json` ở cùng thư mục gốc.

## Cải tiến trong bản rà soát này
1. Thống nhất tiêu đề, mô tả SEO, Open Graph và Schema.org theo thương hiệu “Tiếng Anh Giao Tiếp Biên Hòa”.
2. Thêm liên kết bỏ qua điều hướng để hỗ trợ bàn phím và trình đọc màn hình.
3. Làm rõ trạng thái “Bản thảo · chờ thẩm định” ngay trong từng kết quả Industrial, không chỉ ở phần chi tiết.
4. Đổi tiêu đề thư viện từ “chuyên mục thực tế” thành “chuyên mục bản thảo” để tránh hàm ý nội dung đã được thẩm định.
5. Thêm tự chọn chủ đề đầu tiên, tự chuyển chủ đề phù hợp khi kết quả tìm kiếm thay đổi và hỗ trợ đường dẫn neo đến từng bài Industrial.
6. Đặt vùng đếm kết quả ở trạng thái thông báo trợ năng (`role=status`, `aria-live`).
7. Sửa đường dẫn JSON dự phòng để khớp cấu trúc triển khai thực tế: `industrial_lessons.json` ở thư mục gốc.
8. Cập nhật hướng dẫn triển khai và cảnh báo về dữ liệu lưu tiến độ Local Storage.

## Vấn đề nội dung cần xử lý trước khi gọi là bản 10/10
- 100/100 bài đều gắn cùng mức `A2–B2`; chưa có phân tầng độ khó theo chủ đề.
- Cả 100 bài lặp lại cùng một bộ ba lỗi thường gặp; các lỗi này không đặc thù cho từng chủ đề Industrial.
- Nhiều đoạn kiến thức cốt lõi và câu mẫu có cấu trúc khuôn mẫu, chưa đủ tính chuyên biệt theo từng vai trò/công đoạn.
- IPA được ghi chú là tham khảo và vẫn cần đối chiếu từ điển phát âm đáng tin cậy.
- Dịch thuật và thuật ngữ nhà máy cần người có chuyên môn/người làm tại doanh nghiệp rà soát.

Không tự động đổi trạng thái bài học sang `published`. Nội dung kỹ thuật và an toàn phải được đối chiếu với SOP, tiêu chuẩn và quy định hiện hành của doanh nghiệp; website không thay thế các tài liệu đó.

## Giới hạn kiểm thử
- Chưa chạy kiểm thử trình duyệt thực tế (desktop/mobile), kiểm thử tương tác end-to-end, Lighthouse/Core Web Vitals hoặc kiểm thử trên môi trường Cloudflare Pages đã deploy.
- Chưa xác nhận hiệu lực lập chỉ mục, rich results, chia sẻ mạng xã hội hoặc tốc độ tải trên mạng di động thực tế.
- Vì vậy, đây là rà soát mã nguồn tĩnh và kiểm tra cú pháp, không phải chứng nhận chất lượng production hay cam kết điểm 10/10.

## Triển khai
Giải nén gói ZIP và tải toàn bộ nội dung bên trong lên thư mục gốc của Cloudflare Pages. Giữ `index.html` và `industrial_lessons.json` cùng cấp. Sau khi deploy, kiểm tra lại URL thật trên điện thoại và máy tính.
