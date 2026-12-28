NEON SURVIVAL WORLD MAP — gồm 4 file

Cấu trúc:
public/
  index.html  — trang chính
  style.css   — giao diện và nút điều khiển
  game.js     — mã game 3D
README.txt    — hướng dẫn

Đưa lên GitHub Pages:
- Nếu dùng GitHub Pages kiểu Deploy from a branch, chọn /(root) thì cần đặt 3 file trong public/ ra thư mục gốc repository.
- Hoặc dùng GitHub Actions/workflow để publish nội dung thư mục public.
- Game cần Internet để tải Three.js từ CDN.

Điều khiển:
Điện thoại: joystick trái; BẮN, NHẢY, LƯỚT bên phải.
Máy tính: WASD, rê chuột để xoay camera, Space để nhảy, click để bắn.
