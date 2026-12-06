# Báo cáo kiểm tra và chỉnh sửa website

## Phạm vi
- `index(6).html` (HTML/CSS/JavaScript, khoảng 218 KB ban đầu)
- `industrial_lessons.json` (100 bài, 10 nhóm chuyên môn)

## Lỗi kỹ thuật đã xử lý
1. **Phụ thuộc đường dẫn dữ liệu rời:** trang gọi `data/industrial_lessons.json`; khi chỉ upload HTML, khu vực Industrial không có dữ liệu. Phiên bản mới nhúng dữ liệu để HTML chạy độc lập, đồng thời giữ JSON riêng trong gói triển khai để chỉnh sửa về sau.
2. **Sai tên trường trình độ:** dữ liệu dùng `language_level`, giao diện cũ chỉ đọc `level`, dẫn đến hiển thị mức mặc định. Đã sửa để ưu tiên `language_level`.
3. **Tìm kiếm Industrial quá hẹp:** trước đây chỉ tìm tiêu đề và nhóm; hiện tìm cả từ vựng, IPA, câu mẫu, bản dịch, nội dung, bài tập và checklist, đồng thời không phân biệt dấu tiếng Việt.
4. **Bộ chọn thư viện không hoạt động:** dropdown 100 thư viện không liên kết với dữ liệu 100 chủ đề. Đã bỏ điều khiển gây hiểu nhầm và sửa số liệu thành 10 nhóm chuyên môn, 100 chủ đề bản thảo, 10 thành tố/bài.
5. **Thiếu dự phòng khi tải dữ liệu:** đã thêm kiểm tra dữ liệu nhúng, xác thực cấu trúc cơ bản và thông báo lỗi thân thiện.
6. **Lưu tiến độ có thể gặp dữ liệu Local Storage sai định dạng:** đã thêm kiểm tra kiểu dữ liệu trước khi thao tác với danh sách câu lưu và tiến độ.
7. **Tìm kiếm tổng quát dùng danh sách phần tử chụp một lần:** chuyển sang truy vấn động khi người dùng tìm kiếm và chuẩn hóa dấu tiếng Việt.
8. **Tải thừa tích hợp Supabase không cấu hình:** bỏ hai script bên ngoài không cần thiết; dữ liệu tĩnh chạy trực tiếp, không phụ thuộc khóa/API.
9. **SEO kỹ thuật:** bổ sung robots meta, `robots.txt` và `sitemap.xml` cho URL Pages hiện tại.

## Kết quả kiểm tra tự động
- JSON hợp lệ: 100 bản ghi.
- Mỗi bản ghi có 10 thành tố; không có tiêu đề bài trùng nhau.
- 10 nhóm chuyên môn, mỗi nhóm 10 bài.
- HTML parse được; không phát hiện ID trùng lặp.
- Các khối JavaScript nội tuyến vượt qua `node --check`.
- Đã kiểm tra cấu trúc ZIP và các tệp triển khai.
- Không thể xác nhận hành vi trên máy chủ Cloudflare Pages thực tế trong phiên này; cần deploy thử và kiểm tra trên tên miền thật.

## Vấn đề nội dung còn cần biên tập chuyên môn
- Cả 100 bài đang mang trạng thái `draft_for_teacher_review`; không được giới thiệu là nội dung đã kiểm duyệt.
- 100/100 bài đang dùng cùng một bộ 3 lỗi thường gặp; cần thay bằng lỗi đặc thù từng chủ đề.
- Các câu mẫu dạng `Please compare the actual output with ...` có tính khuôn mẫu; một số chủ đề không kết hợp tự nhiên với động từ/cụm từ `compare ... with ...`.
- Trình độ hiện đều ghi `A2–B2`; cần phân tầng chính xác theo độ khó của từng chủ đề.
- IPA cần được giáo viên/biên tập viên đối chiếu từ điển uy tín trước khi xuất bản.

## Cách triển khai
Giải nén `website-deploy-package.zip` và upload **toàn bộ nội dung bên trong** lên Cloudflare Pages. `index.html` tự chứa dữ liệu bài học; thư mục `data/` giữ bản JSON nguồn có thể biên tập. Nếu đổi sang tên miền riêng, cập nhật canonical, `og:url`, URL trong `robots.txt` và `sitemap.xml`.
