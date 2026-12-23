# VPL Practice — Website Luyện Tập Lập Trình Python

Website luyện tập lập trình mô phỏng giao diện Moodle VPL, tích hợp trình soạn thảo **Monaco Editor** (kèm gợi ý code Python) và hệ thống chấm bài tự động bằng **Python 3**.

## Yêu cầu môi trường

- **Node.js** `>= 18` (kèm `npm`)
- **Python** `>= 3.10` (đã thêm vào `PATH`, dùng lệnh `python` trên Windows hoặc `python3` trên macOS/Linux)
- **pip** để cài đặt thư viện Python trong `requirements.txt`

## Hướng dẫn cài đặt

Mở terminal tại thư mục `vpl-practice`:

### 1. Cài đặt thư viện Python
```bash
pip install -r requirements.txt
```

### 2. Cài đặt thư viện Node.js
```bash
npm install
```

## Hướng dẫn chạy

Chạy đồng thời backend chấm bài (cổng `3001`) và giao diện web (cổng `5173`):

```bash
npm run dev
```

Sau đó mở trình duyệt tại địa chỉ:

```
http://localhost:5173
```

### Các lệnh riêng lẻ (tùy chọn)

- Chỉ chạy backend sandbox: `npm run server`
- Chỉ chạy frontend Vite: `npm run client`
- Build bản production cho frontend: `npm run build`

## Danh sách bài tập

1. **VPL-01 (`Base.py`)** — 4 test case:
   - `encrypt_with_key`
   - `filter_file_by_folder`
   - `group_names_by_lastname`
   - `apply_blue_tint`
2. **VPL-02 (`Student.py` & `StudentManager.py`)** — 8 test case:
   - `test_update_gpa (inline)`
   - `test_get_fee (inline)`
   - `test_read_student_from_file`
   - `test_read_course_from_file`
   - `test_find_best_student_fee`
   - `test_find_best_student sem1`
   - `test_find_best_student sem2`
   - `test_get_course_rankd`

## Deploy lên server (gửi link cho người khác làm)

### Cách 1: Đưa lên server online miễn phí (Render / Railway)
1. Tạo một repository mới trên GitHub và push thư mục `vpl-practice` lên.
2. Vào [render.com](https://render.com) → **New** → **Blueprint** (hoặc **Web Service**) → chọn repo vừa push.
3. Render sẽ tự đọc file `render.yaml` và `Dockerfile` (có sẵn Node.js + Python 3 + `numpy` + `pandas`), build và cấp link `https://<ten-app>.onrender.com`.

### Cách 2: Chạy bằng Docker
```bash
docker build -t vpl-practice .
docker run -p 3001:3001 vpl-practice
```

### Cách 3: Mở link public tạm thời từ máy cá nhân (Cloudflare Quick Tunnel)
```bash
npm run build
npm start
# Mở terminal khác:
cloudflared tunnel --url http://localhost:3001
```
*(Link hoạt động miễn là máy tính vẫn bật; không nên dùng cách này cho người lạ vì backend thực thi mã Python trực tiếp.)*

## Lưu ý

- Mã nguồn bạn viết được tự động lưu tạm vào `localStorage` của trình duyệt khi nhấn nút **Lưu**.
- Mỗi lần chạy test đều thực thi mã Python thật trong thư mục tạm cô lập với giới hạn thời gian `5s/test`.
- Nếu báo lỗi không kết nối được backend, hãy đảm bảo bạn chạy `npm run dev` (hoặc chạy song song `npm run server` và `npm run client`).
