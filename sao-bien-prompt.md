# Sao biển đi dạo

Hãy triển khai trò **Sao biển đi dạo** trong ứng dụng Expo/React Native **Bé đi tìm** của repo này. Đọc AGENTS.md, xem các màn chơi hiện có và làm theo quy trình của dự án. Thêm thẻ trò chơi vào menu, tạo màn chơi bằng Expo Router và dùng nút quay lại dễ chạm. Giữ các trò hiện có hoạt động bình thường.

## Hình ảnh

Xem ảnh `sao-bien-mau.png` ở thư mục gốc. Giữ phong cách tranh thiếu nhi, sao biển cam chấm vàng, nước xanh ngọc, cát vàng, rong biển, cá vàng và vỏ sò hồng. Tách các thành phần để chúng chuyển động độc lập. Chừa đủ khoảng trống cho sao biển bò quanh màn hình. Hỗ trợ điện thoại và máy tính bảng ở cả hai hướng.

Ưu tiên tính chính xác sinh học hơn tư thế trong ảnh. Kiểm tra các hành vi với nguồn đáng tin cậy từ viện hải dương học hoặc thủy cung. Dùng góc nhìn từ trên xuống, cả năm cánh trải trên cát, mặt có miệng và chân ống hướng xuống. Thay khuôn mặt hoạt hình bằng hoa văn tự nhiên. Loại bỏ tư thế đứng, bước bằng cánh và động tác vẫy chào như người.

## Tương tác

- **Chạm từng cánh.** Nhận diện đúng cánh theo hình dạng hiện tại. Đầu cánh đó hơi cong lên rồi hạ xuống như khi khám phá bề mặt. Các cánh còn lại vẫn bám đáy. Bé có thể chạm khi sao biển đang bò.
- **Rê ngón tay trên cát.** Dùng vị trí ngón tay làm đích. Sao biển bò chậm, đổi hướng mượt, các cánh uốn nhẹ độc lập. Chân ống bên dưới bám và kéo cơ thể tiến lên. Thể hiện điều này qua chuyển động sát đáy và bóng đổ. Khi bé nhấc tay, sao biển dừng nhẹ nhàng. Giữ toàn thân trong vùng chơi.
- **Chạm cá.** Cá quẫy đuôi, đổi hướng và bơi tránh nhẹ. Chọn loài cá phù hợp với môi trường sống của sao biển.
- **Chạm bong bóng.** Bong bóng khí từ khe đá nổi lên. Bé chạm thì bong bóng tách thành vài bọt nhỏ tiếp tục nổi. Tách nguồn bọt khỏi miệng cá.
- **Chạm vỏ sò.** Dùng hình sò điệp sống, hai mảnh vỏ hé mở và khép nhanh khi bị kích thích, sau đó từ từ mở lại. Bỏ viên ngọc trong ảnh mẫu.

Thiết kế cho bé chơi bằng một ngón tay, không cần đọc chữ, không tính điểm hay giới hạn thời gian. Ưu tiên phản hồi tức thì và chuyển động mượt. Dừng hoạt ảnh khi rời màn chơi.

## Kiểm tra

Chạy typecheck, lint và smoke theo AGENTS.md. Kiểm tra trên trình mô phỏng iOS từng cánh, rê đổi hướng, chạm cá, bong bóng, vỏ sò, xoay màn hình và quay lại menu. Xem ảnh chụp và xác nhận sao biển luôn nằm sát đáy. Báo rõ phần đã kiểm tra và phần còn thiếu.
