# Báo cáo triển khai FE — self-signup-account-tiers

Ngày 2026-11-30. Phạm vi TASKS 9–14 trong `HANDOFF_FE_CODEX.md`, đối chiếu `docs/API_CONTRACT.md` và DTO của BE.

## File đã đổi

| File | Nội dung |
| --- | --- |
| `src/auth/AuthProvider.jsx` | Đăng ký và đăng nhập dùng chung hàm lưu phiên. Đồng bộ hồ sơ và hạng qua `GET /auth/me` khi khôi phục phiên hoặc lấy lại focus. |
| `src/App.jsx`, `src/pages/LoginPage.jsx` | Route và form `/register`, liên kết hai chiều, giữ đích quay lại và xử lý lỗi 409. Guard cho `/users/new` và `/admin/users`. |
| `src/utils/account.js`, `src/components/AccountRoleSelect.jsx` | Dùng chung validation khi tạo tài khoản, nhãn và lựa chọn hạng. |
| `src/components/Common.jsx`, `src/pages/AccountPage.jsx` | Menu hiển thị hạng, trang tạo tài khoản cho phép admin chọn hạng, hồ sơ cập nhật phiên. |
| `src/pages/AdminUsersPage.jsx`, `src/hooks/useUserSearch.js`, `src/components/CoHostPicker.jsx` | Dùng chung tìm kiếm qua `GET /users?q=`. Quản trị viên đổi hạng, xem kết quả và lỗi 409 khi hạ hạng admin cuối. |
| `src/pages/HomePage.jsx` | Hiển thị giới hạn 15 phút và lý do khóa Lên lịch cho hạng Thường. Hiển thị kết quả nếu admin tự hạ hạng và quay về trang chủ. |
| `src/components/MeetingRoom.jsx`, `src/pages/MeetingPage.jsx` | Đếm ngược từ `meeting.expiresAt`, cảnh báo một lần khi còn tối đa 2 phút, duy trì trạng thái đã cảnh báo qua lần gia hạn token. Dùng luồng `ROOM_DELETED` hiện có để hiện màn kết thúc. |
| `src/meeting-ui.css`, `src/theme.css` | Bố cục bảng quản trị, nhãn hạng và lý do khóa Lên lịch dùng theme hiện có. |
| `tests/ui-smoke.mjs` | Kiểm tra validation, đăng ký thành công/409, session và menu theo hạng, truy cập route, tìm và đổi hạng, 409 admin cuối, giới hạn 15 phút, countdown, cảnh báo 2 phút và kết thúc qua `ROOM_DELETED`. |
| `tests/domain.test.js`, `tests/ui-smoke.mjs` | Sửa hai assertion cũ về quyền khách theo contract hiện hành. Khách có thể được cấp đồng chủ trì và chỉ tài khoản có thể được chuyển chủ trì. |
| `.gitignore`, `SESSION_SUMMARY.md`, báo cáo này | Ngoại lệ cho đúng file báo cáo và cập nhật trạng thái triển khai FE. |

## Kiểm tra

| Lệnh | Kết quả | Exit code |
| --- | --- | --- |
| `npm run lint` | PASS | 0 |
| `npm run build` | PASS, Vite production build | 0 |
| `npm test` | PASS, 6/6 | 0 |
| `npm run test:ui` | PASS, smoke suite qua React DOM/jsdom | 0 |

## Điều chưa làm

- Chưa chạy với BE, LiveKit và thiết bị thật. UI smoke chạy bằng React DOM/jsdom với API, LiveKit và thiết bị mô phỏng.
- Lên lịch cho Pro/Quản trị tiếp tục ở trạng thái “Sắp có” theo giao diện hiện tại. Handoff chỉ yêu cầu cập nhật lý do khóa cho hạng Thường.
- Không sửa BE, `docs/API_CONTRACT.md`, `src/api/client.js`, polling, gia hạn token, topics, logic quyền trong phòng hoặc dependency. Không commit, không deploy.
