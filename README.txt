NEON ZOMBIE OPS — UPDATE 38 RENDER FIX

Cấu trúc có bản chạy ở thư mục gốc và bản sao trong public để tránh lỗi đường dẫn.

Cấu hình Render Static Site khuyến nghị:
- Root Directory: để trống
- Publish Directory: .
- Build Command: để trống

Sau khi upload: commit toàn bộ 4 file ở thư mục gốc (index.html, game.js, style.css, README.txt). Có thể giữ thư mục public. Sau đó vào Render > Manual Deploy > Deploy latest commit.

index.html ở thư mục gốc tải ./style.css và ./game.js, vì vậy không cần chuyển hướng qua /public/.
