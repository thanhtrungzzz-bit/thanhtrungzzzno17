NEON ZOMBIE OPS — UPDATE 31: APOCALYPSE REBORN

Source website game evolved from Update 30.

UPDATE 31 additions implemented in public/game.js:
- New ION STORM battlefield protocol in wave rotation. It changes fog color/density, increases enemy toughness and speed, and tags living regular infected as IONIZED for a close-range surge threat.
- IONIZED infected deal a slightly stronger contact hit than standard infected.
- Kill-chain credit payouts scale after a 4-kill streak, capped at +150 credits per kill, with in-game toast feedback.
- Existing wave protocols, special infected, PHASER flankers, Elite, boss enrage/slam, operator EXO visuals, weapons, supplies, drone, dodge, EMP, stamina, minimap and mobile/PC controls retained.

Run/deploy using the same setup as previous source versions. This is a website game source ZIP, not a native iOS IPA.


UPDATE 32 — TITAN TACTICAL OVERDRIVE
- Thêm kỹ năng EMP xung kích có nút riêng trên màn hình, dùng được PC và mobile.
- EMP tạo hiệu ứng vòng năng lượng 3D, làm chậm zombie trong vùng, gây sát thương nhỏ; boss bị giảm máu và chậm tạm thời.
- Hồi chiêu 18 giây, HUD hiện thời gian hồi; bấm E trên PC hoặc chạm nút EMP trên điện thoại.
- Giữ nguyên gameplay, hệ thống đợt, boss, vũ khí và tiến trình nâng cấp từ Update 31.


UPDATE 32 — TITAN TACTICAL OVERDRIVE
- Nâng cấp kỹ năng EMP hiện có: xung điện gây sát thương nhẹ, làm chậm zombie trong bán kính 32m và ảnh hưởng boss.
- Hiệu ứng vòng năng lượng 3D được làm mượt; cooldown tăng lên 18 giây để cân bằng.
- Dùng nút EMP trên mobile hoặc phím F trên PC; vẫn giữ nguyên các nút điều khiển cũ.


UPDATE 33 — TITAN TACTICAL OVERDRIVE // FIELD EXPANSION
- Sửa lỗi khởi chạy: helper DOM $ được khai báo trước mọi lần sử dụng, tránh lỗi Cannot access '$' before initialization.
- Tối ưu hiệu năng mobile: tắt khử răng cưa và shadow map động trên thiết bị cảm ứng, giảm pixel ratio; PC vẫn giữ shadow map ở mức cân bằng.
- Thêm lựa chọn 3 chiến trường: Thành phố, Căn cứ quân sự, Phòng thí nghiệm; đổi bảng màu môi trường trực tiếp trước khi triển khai.
- Thêm biến thể zombie đột biến TOXIC và STALKER trong các đợt sau, với tốc độ/sức bền và ngoại hình riêng.
- Giữ nguyên hệ thống vũ khí, boss, EMP, drone, tiếp tế, nâng cấp, minimap và điều khiển hiện có.

UPDATE 34 — TITAN APOCALYPSE EXPANSION
- Added distinct battlefield landmark kits for CITY, MILITARY and LAB environments.
- Added SAPPER infected: fast approach and close-range blast threat.
- Added TANK infected: heavily armored, slow, high-durability heavy unit.
- Added MEDIC infected: restores nearby infected over time; prioritize it in a group.
- Reduced device pixel ratio for a steadier mobile rendering workload.
- Throttled minimap redraw to reduce per-frame canvas work.
- Added blur/visibility control release to prevent stuck movement/fire after switching Safari tabs.
- Existing combat, boss, support drone, weapons, upgrades and wave systems retained.

Validation:
- JavaScript syntax checked with Node.js.
- ZIP archive integrity checked after packaging.
- Browser gameplay and real-device FPS still require a Safari/desktop playtest.
