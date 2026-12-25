# Đăng nhập Google: cấu hình còn thiếu

Code FE đã xong (trang đăng nhập và đăng ký). Chưa chạy thật được cho tới khi hoàn tất các mục dưới đây. API: mục 12 của [FE_AUTH_API_RESPONSE.md](./api/FE_AUTH_API_RESPONSE.md).

## Còn thiếu

- [ ] **`VITE_GOOGLE_CLIENT_ID`** (đang để trống trong `.env`). Dạng `xxxx.apps.googleusercontent.com`, lấy từ team backend hoặc Google Cloud Console → Credentials → OAuth client ID, loại **Web application**.
- [ ] **Backend: `GoogleAuth:ClientIds`** phải chứa đúng Client ID trên, nếu không API luôn trả `401 Auth.InvalidGoogleToken`.
- [ ] **Google Cloud Console → Authorized JavaScript origins**:
  - Local: `http://localhost` và `http://localhost:5173`. Mở trang bằng `localhost`, không dùng `127.0.0.1`.
  - Staging và production: domain thật của FE, dạng `https://...`, không kèm path.
- [ ] **OAuth consent screen**: khai báo tên app, email hỗ trợ. Nếu app đang ở trạng thái Testing, thêm tài khoản dùng thử vào Test users.
- [ ] **HTTPS cho staging/production**: Google chỉ chấp nhận `http` với `localhost`. `.env.staging` đang gọi API qua `http://anisopteraskypie.duckdns.org`; nếu FE chuyển sang HTTPS thì API cũng phải là HTTPS, nếu không trình duyệt chặn (mixed content).

Không cần Client Secret, không cần Authorized redirect URIs (FE dùng popup).

## Điền Client ID ở đâu

| Trường hợp                      | File                                                  |
| ------------------------------- | ----------------------------------------------------- |
| Dùng chung mọi môi trường       | `.env`                                                |
| Client ID riêng từng môi trường | `.env.development`, `.env.staging`, `.env.production` |
| Chỉ thử trên máy mình           | `.env.local` (git bỏ qua)                             |

Client ID là thông tin công khai nên commit được. Giá trị được nhúng vào bundle lúc build: đổi xong phải khởi động lại `npm run dev`, hoặc build lại image. CI build từ các file `.env*` đã commit, nên `.env.local` không có tác dụng trên staging/production.

Khi để trống: môi trường development hiện cảnh báo thay cho nút Google, staging/production ẩn hẳn nút.

## Cần kiểm tra lại

- [ ] `VITE_API_BASE_URL` trong `.env.development` là `http://localhost:8080/api`, còn tài liệu API ghi backend chạy ở `http://localhost:5244`. Xác nhận cổng đúng.
- [ ] CORS của backend cho phép `http://localhost:5173` (dev gọi API khác origin).
