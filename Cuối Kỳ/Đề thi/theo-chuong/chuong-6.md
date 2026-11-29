# Chương 6 · Deadlock

[Chỉ mục đề theo chương](README.md) · [PDF gốc](../README.md) · [Bài ôn Ch6](../../../output/chuong-6/README.md)

Bấm số trang để mở bản đọc. Số câu theo từng phần in trên đề. Cột lưu ý ghi dữ kiện chung hoặc chỗ cần kiểm trong PDF gốc.

## Trắc nghiệm · 27 câu

| Mã đề | Câu | Trang PDF | Mục hoặc chủ đề | Lưu ý |
|---|---|---|---|---|
| CK-2425-1 | 6 | [2](../cache/CK-2425-1.md#trang-2) | 6.5 · Xác định chuỗi an toàn | Dùng bảng chung của câu 6–7. |
| CK-2425-1 | 7 | [2](../cache/CK-2425-1.md#trang-2) | 6.6 · Kiểm yêu cầu cấp phát | Dùng bảng chung của câu 6–7. |
| CK-2425-1 | 9 | [2](../cache/CK-2425-1.md#trang-2) | 6.2 · Chu trình trong đồ thị cấp phát | Chọn phát biểu sai. |
| CK-2425-1 | 18 | [3](../cache/CK-2425-1.md#trang-3) | 6.7 · Độ phức tạp phát hiện deadlock | — |
| CK-2324-2 | 2 | [1](../cache/CK-2324-2.md#trang-1) | 6.5 · Banker: nhận diện chuỗi an toàn | Dùng bảng Allocation, Max và Available. |
| CK-2324-2 | 4 | [2](../cache/CK-2324-2.md#trang-2) | 6.1 · Các điều kiện cần của deadlock | — |
| CK-2324-2 | 10 | [3](../cache/CK-2324-2.md#trang-3) | 6.2, 6.7 · Xét deadlock từ trạng thái giữ và yêu cầu tài nguyên | — |
| CK-2324-1 | 1 | [1](../cache/CK-2324-1.md#trang-1) | 6.1 · Điều kiện cần của deadlock | — |
| CK-2324-1 | 8 | [2](../cache/CK-2324-1.md#trang-2) | 6.4 · Tránh deadlock và trạng thái an toàn | — |
| CK-2324-1 | 18 | [3](../cache/CK-2324-1.md#trang-3) | 6.2 · Tính chất đồ thị cấp phát tài nguyên | — |
| CK-2324-1 | 19 | [3](../cache/CK-2324-1.md#trang-3) | 6.8 · Phục hồi bằng chấm dứt tiến trình | Đề hỏi phương án hiệu quả nhưng chưa nêu tiêu chí; kiểm trước khi chấm. |
| CK-2324-1 | 23 | [4](../cache/CK-2324-1.md#trang-4) | 6.7 · Tính chất đồ thị wait-for | — |
| CK-2223-2 | 5 | [2](../cache/CK-2223-2.md#trang-2) | 6.1–6.4 · Điều kiện deadlock và trạng thái an toàn | — |
| CK-2223-2 | 11 | [2](../cache/CK-2223-2.md#trang-2) | 6.5 · Chọn giải thuật tránh deadlock cho tài nguyên có nhiều thực thể | — |
| CK-2223-2 | 12 | [3](../cache/CK-2223-2.md#trang-3) | 6.5/6.7 · Phân tích cấp phát tài nguyên và câu hỏi deadlock | Bảng cho Max, không cho Request hiện tại; cần làm rõ giả định trước khi chấm |
| CK-2223-2 | 14 | [3](../cache/CK-2223-2.md#trang-3) | 6.2 · Đỉnh, cạnh và chu trình của đồ thị cấp phát tài nguyên | — |
| CK-2223-2 | 18 | [4](../cache/CK-2223-2.md#trang-4) | 6.3–6.7 · So sánh ngăn, tránh và phát hiện deadlock | — |
| CK-2223-1 | 4 | [1](../cache/CK-2223-1.md#trang-1) | 6.1–6.4 · Chu trình trong đồ thị và trạng thái an toàn | — |
| CK-2223-1 | 5 | [2](../cache/CK-2223-1.md#trang-2) | 6.2 · Nhận diện deadlock từ các quan hệ giữ và yêu cầu tài nguyên | — |
| CK-2223-1 | 7 | [2](../cache/CK-2223-1.md#trang-2) | 6.5 · Kiểm tra các chuỗi an toàn trong thuật toán Banker | Xem bảng Allocation, Max và Available |
| CK-2223-1 | 20 | [4](../cache/CK-2223-1.md#trang-4) | 6.7 · Phát hiện deadlock bằng đồ thị wait-for | — |
| CK-2223-1 | 22 | [4](../cache/CK-2223-1.md#trang-4) | 6.3–6.8 · Phân biệt ngăn, tránh và phục hồi deadlock | — |
| CK-2223-1 | 23 | [4](../cache/CK-2223-1.md#trang-4) | 6.3 · Nhận diện phương pháp phá điều kiện cần của deadlock | — |
| CK-2021-1 | 2 | [1](../cache/CK-2021-1.md#trang-1) | 6.2–6.4 · Trạng thái an toàn và chu trình RAG | Bản scan; bỏ qua nét bút viết tay. |
| CK-2021-1 | 4 | [1](../cache/CK-2021-1.md#trang-1) | 6.1 · Bốn điều kiện cần để deadlock xảy ra | — |
| CK-2021-1 | 10 | [2](../cache/CK-2021-1.md#trang-2) | 6.4 · Định nghĩa trạng thái cấp phát tài nguyên | — |
| CK-2021-1 | 12 | [2](../cache/CK-2021-1.md#trang-2) | 6.2, 6.7 · Tính chất đồ thị RAG và wait-for | Kiểm kỹ phương án D (đề in "mỗi tiến trình" thay vì "mỗi loại tài nguyên") trước khi chấm. |

## Phần tự luận · 5 câu hoặc ý

| Mã đề | Câu | Trang PDF | Mục hoặc chủ đề | Lưu ý |
|---|---|---|---|---|
| CK-2425-1 | 1b | [4](../cache/CK-2425-1.md#trang-4) | 6.4 · Quan hệ giữa trạng thái không an toàn và deadlock | Đúng/Sai. |
| CK-2324-2 | 1b | [3](../cache/CK-2324-2.md#trang-3) | 6.3–6.4 · Phân biệt ngăn và tránh deadlock | Đúng/Sai, đề in ở phần Tự luận. |
| CK-2324-2 | 2b | [4](../cache/CK-2324-2.md#trang-4) | 6.7 · Loại đồ thị dùng để phát hiện deadlock | Trả lời ngắn bằng tiếng Anh, tối đa hai từ theo đề. |
| CK-2324-1 | 1 | [4](../cache/CK-2324-1.md#trang-4) | 6.6 · Banker: kiểm một yêu cầu tài nguyên | Dùng bảng Allocation, Max và Available. |
| CK-2021-1 | a–b | [3](../cache/CK-2021-1.md#trang-3)–[4](../cache/CK-2021-1.md#trang-4) | 6.5–6.6 · Banker: kiểm tra an toàn (a) và yêu cầu P3 (b) | Bảng Allocation, Max, Available ở cuối trang 3; câu hỏi ở trang 4. |

## Câu liên quan từ chương khác

Câu liên môn được tính ở chương chính.

| Mã đề | Câu | Trang PDF | Mục hoặc chủ đề | Lưu ý |
|---|---|---|---|---|
| CK-2425-1 | 12 | [3](../cache/CK-2425-1.md#trang-3) | 5.11 · Deadlock trong Dining Philosophers | Đề in hai nhãn D; kiểm PDF gốc và ghi rõ nếu chuẩn hóa nhãn. Liên hệ Ch6. |
| CK-2223-1 | 6 | [2](../cache/CK-2223-1.md#trang-2) | 5.11 · Đọc mã semaphore của bài toán các triết gia ăn tối | Xem hình mã nguồn trong PDF. Liên hệ Ch6. |
