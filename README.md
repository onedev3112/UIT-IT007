# Ôn tập Hệ điều hành — UIT

> **Web App Ôn Thi Cuối Kỳ (Laptop & Điện thoại — PWA):** Mã nguồn tĩnh nằm tại [`docs/`](docs/index.html) (65 video bài giảng đồng bộ tóm tắt slide + 183 câu hỏi gồm 6 đề thật 2020–2025 đã lọc bỏ Ch9 và bộ bổ trợ Ch4–Ch8).
> - Bật **GitHub Pages** tại `Settings → Pages → Branch: main / Folder: /docs` để mở trực tiếp tại https://onedev3112.github.io/UIT-IT007/ (hỗ trợ *Add to Home Screen* trên điện thoại).
> - Hoặc đọc bản Markdown trọn gói: **[Tổng hợp kiến thức thi cuối kỳ (Ch5–Ch8 + nền tảng Ch1–Ch4)](output/TONG_HOP_CUOI_KY_HDH.md)** · [Mục lục học theo LMS](output/THU_TU_HOC_HDH.md).

- [Chương 1 — 1.1–1.4 và 1.2 mở rộng](output/chuong-1/README.md).
- [Chương 2 — 2.1–2.5](output/chuong-2/README.md).
- [Chương 3 — mục lục hai phần](output/chuong-3/README.md).
- [Chương 4 — mục lục ba phần và giới hạn slide](output/chuong-4/README.md).
- [Chương 5 — Đồng bộ hóa tiến trình](output/chuong-5/README.md).
- [Chương 6 — Tắc nghẽn (Deadlock)](output/chuong-6/README.md).
- [Chương 7 — Quản lý bộ nhớ](output/chuong-7/README.md).
- [Chương 8 — Bộ nhớ ảo](output/chuong-8/README.md).
- [Chương 9 — Hệ điều hành Linux và Windows](output/chuong-9/README.md).

| Nơi lưu | Công dụng |
|---|---|
| [memory.md](memory.md) | Mốc hiện tại, bài tiếp và câu chờ |
| [AGENTS.md](AGENTS.md) | Quy tắc đọc nguồn và lưu memory tiết kiệm token |
| memory/chuong-*.md | Điểm nhầm/kết quả theo chủ đề, không bắt buộc theo phiên |
| [memory/cau-sai.md](memory/cau-sai.md) | Chỉ mục câu cần ôn và lịch sử kiểm tra lại theo chương |
| [memory/nguon-va-pham-vi.md](memory/nguon-va-pham-vi.md) | Mã tài liệu, phạm vi, lưu ý đã đối chiếu |
| `Lý thuyết/` | PDF/PPTX gốc, giữ nguyên |
| `Lý thuyết/pdf/` | Cache chữ theo slide/trang, chỉ mục và manifest |
| [output/KE_HOACH_ON_HDH.md](output/KE_HOACH_ON_HDH.md) | Cách ôn từ khóa và khuôn đáp án ngắn |
| [Cuối Kỳ/Đề thi/README.md](<Cuối Kỳ/Đề thi/README.md>) | Chỉ mục 6 đề cuối kỳ (2020–2025), cache đọc nhanh và vị trí bài tập trong slide |
| [Cuối Kỳ/Đề thi/theo-chuong/README.md](<Cuối Kỳ/Đề thi/theo-chuong/README.md>) | Bảng tra 125 câu trắc nghiệm và 24 ý tự luận cuối kỳ phân loại theo Ch5–Ch9 |
| `Giữa Kỳ/User/` | Ảnh ví dụ cách hỏi, chưa phải bộ đề đầy đủ |
| `tools/` | Công cụ trích xuất lại có kiểm nguồn thay đổi |
| `tmp/study_audit/` | Đối chiếu tạm, không lưu tiến độ |

Giữ tên `Lý thuyết/pdf/` theo yêu cầu để gom bản đọc; hiện dùng **Markdown theo slide/trang**, không phải PDF chuyển đổi. Nguồn Ch1 và Ch5–Ch9 đã là PDF nên không tạo thêm PDF trùng. Hình/sơ đồ/bố cục công thức vẫn tra nguồn gốc khi cần. Không extraction lại mỗi lần học.

## Tự kiểm: Điền khuyết & Trắc nghiệm

- **Điền khuyết / Tự luận ngắn**: Có thể yêu cầu câu tự soạn từ bài đã soạn của chương hoặc mục muốn ôn, không cần theo thứ tự hay tiến độ. Mặc định một lượt gồm ba ý; có thể yêu cầu số lượng khác. Mỗi ý điền thuật ngữ tiếng Anh đầy đủ (1–3 từ, hoặc đúng 1 từ nếu theo khuôn giữa kỳ) hoặc một số theo yêu cầu đề.
- **Trắc nghiệm (tự soạn hoặc trích đề cuối kỳ)**: Có thể chọn theo chương, mục, chủ đề hoặc mã đề cụ thể; tra nhanh câu đề cũ qua [chỉ mục đề theo chương](<Cuối Kỳ/Đề thi/theo-chuong/README.md>). Đáp án được giữ kín đến khi bạn trả lời.

Sau khi trả lời, câu được chữa kèm giải thích ngắn, phân biệt hiểu khái niệm với đúng thuật ngữ và định dạng. Câu trả lời sai hoặc chưa nhớ được lưu trong [chỉ mục câu sai](memory/cau-sai.md) để có thể ôn lại; câu đúng khi đoán cũng được ghi nhận là chưa chắc. Các câu đang chờ và điểm cần chú ý nằm trong [memory.md](memory.md). Không tự báo phần trăm tiến độ trước bài mới.