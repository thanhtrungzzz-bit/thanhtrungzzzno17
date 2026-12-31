NEON ZOMBIE OPS — UPDATE 38.3 (SỬA LỖI ĐIỀU KHIỂN)

Cấu trúc gói:
public/
  index.html
  style.css
  game.js
  README.txt

Đã sửa:
- Khai báo trạng thái phím W/A/S/D và Shift.
- Thêm sự kiện keydown/keyup cho bàn phím và phím mũi tên.
- Xóa trạng thái phím khi cửa sổ mất focus để tránh nhân vật tự di chuyển.

Đưa lên Render Static Site:
- Root Directory: để trống.
- Publish Directory: public
- Build Command: để trống.

Lưu ý: game tải thư viện Three.js từ jsDelivr, dự phòng unpkg, nên cần kết nối internet. Cần trình duyệt hỗ trợ WebGL.
