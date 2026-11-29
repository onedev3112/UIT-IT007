# Cache đề cuối kỳ

Mỗi file `CK-*.md` chia theo trang PDF tính từ 1. Bốn đề có lớp chữ được trích bằng `pdfplumber` (`layout=True`); bố cục cột, bảng, ký hiệu và hình có thể sai hoặc thiếu, cần đối chiếu PDF gốc. Các khoảng trắng bên trong dòng được giữ để hỗ trợ đọc bố cục.

CK-2021-1 và CK-2223-2 chỉ chứa ảnh, không có lớp chữ: ảnh `CK-2021-1-page-*.png` (4 trang; bỏ qua nét bút viết tay) và `CK-2223-2-page-*.png` (5 trang) render trực tiếp từ PDF và được liên kết theo trang trong file Markdown. Chưa có OCR tiếng Việt; không coi ảnh là văn bản đã trích.

`manifest.json` lưu SHA-256, số trang và các trang có ít hoặc không có chữ. `extract.py` giữ bản chữ khi SHA-256 khớp và cache đã có. Nếu thiếu ảnh của một trang, công cụ chỉ kết xuất lại ảnh đó. Khi cần tạo bản chữ mới, chạy bằng Python có `pdfplumber`. Các trang dạng ảnh cần `pdftoppm`. Sau khi PDF nguồn thay đổi, kiểm lại các mục trang/câu tương ứng trong [chỉ mục theo chương](../theo-chuong/README.md).
