# RentTrek — Hướng Dẫn Tích Hợp & Vận Hành Chatbot AI (TrekBot)

Tài liệu hướng dẫn cấu hình và vận hành Trợ lý AI **TrekBot** tư vấn khách hàng cho website RentTrek thông qua **Supabase Edge Function** và **n8n AI Agent**.

---

## 1. Kiến trúc hệ thống

```
[ Khách hàng trên Website RentTrek ]
       │
       ▼ (Giao diện Chatbot thuần JS/CSS)
   chatbot.js & chatbot.css (Chạy trên index.html & san-pham.html)
       │
       ▼ (Gửi messages + sessionId qua HTTPS POST - Kèm Supabase Anon Key)
[ Supabase Edge Function: renttrek-chat ]
       │
       ├─► Đọc bảng `products` trên Supabase Database (Lấy giá, size, mô tả thực tế)
       │
       └─► Đọc Secrets `N8N_WEBHOOK_URL` & `N8N_WEBHOOK_KEY` (Lưu trên Supabase Secrets)
               │
               ▼ (POST JSON { chatInput, sessionId, systemPrompt } kèm header X-RentTrek-Key)
         [ n8n Production Webhook → AI Agent ]
```

---

## 2. Các bước cấu hình trên Supabase (Thực hiện 1 lần)

### Bước 2.1: Chuẩn bị n8n Workflow (Webhook + Header Auth)
1. Trong n8n, cấu hình **Webhook** nhận `POST` với Header Auth là `X-RentTrek-Key` và giá trị bí mật riêng của bạn.
2. Trong node **AI Agent**:
   - **System Message**: `{{ $json.body.systemPrompt }}`
   - **Prompt / User Message**: `{{ $json.body.chatInput }}`
   - **Simple Memory Session Key**: `{{ $json.body.sessionId }}`
3. Trả về JSON dạng `{ "reply": "..." }` từ node **Respond to Webhook**.

---

### Bước 2.2: Cấu hình Secret trên Supabase Dashboard
1. Truy cập [Supabase Dashboard](https://supabase.com/dashboard) và chọn project **RentTrek** (Mã project: `vhacolflnoavgriywsmv`).
2. Vào menu bên trái: **Edge Functions** → **Secrets** (hoặc **Project Settings → Edge Functions → Secrets**).
3. Thêm 2 secrets sau:
   - **Name**: `N8N_WEBHOOK_URL` → **Value**: URL Production Webhook của n8n (ví dụ: `https://renttrek.app.n8n.cloud/webhook/renttrek-chat`)
   - **Name**: `N8N_WEBHOOK_KEY` → **Value**: Khóa bí mật Header Auth `X-RentTrek-Key` đã cấu hình trên n8n.
4. Bấm **Save**.

---

### Bước 2.3: Tạo và Triển khai Edge Function `renttrek-chat`

#### Cách A: Dùng giao diện Supabase Dashboard (Khuyên dùng - Nhanh nhất)
1. Trong mục **Edge Functions**, bấm **Create a new function** (hoặc **Deploy via Dashboard**).
2. Đặt tên function: `renttrek-chat`.
3. Mở file `supabase/functions/renttrek-chat/index.ts` trong mã nguồn, sao chép toàn bộ nội dung và dán vào trình soạn thảo trên Supabase.
4. Bấm **Deploy / Save**.

#### Cách B: Dùng Supabase CLI (Dành cho lập trình viên có sẵn Deno)
Mở terminal trong thư mục `RENTTREK`:
```bash
# Đăng nhập vào Supabase
npx supabase login

# Liên kết với project
npx supabase link --project-ref vhacolflnoavgriywsmv

# Triển khai function
npx supabase functions deploy renttrek-chat --no-verify-jwt
```

---

## 3. Cách chạy thử nghiệm website trên Localhost

Website RentTrek là ứng dụng web tĩnh thuần túy (HTML/CSS/JS), bạn có thể chạy bằng bất kỳ HTTP Server tĩnh nào:

### Dùng Node.js / npx:
Mở terminal trong thư mục dự án và chạy:
```powershell
npx serve .
```
hoặc:
```powershell
npx http-server -p 8000
```
Sau đó mở trình duyệt tại: `http://localhost:3000` hoặc `http://localhost:8000`.

### Hoặc dùng VS Code Live Server:
Nhấp chuột phải vào `index.html` → Chọn **Open with Live Server**.

---

## 4. Kiểm tra các chức năng Chatbot sau tích hợp

Sau khi mở web trên localhost hoặc domain:
1. **Nút Chatbot**: Nhìn thấy nút tròn xanh rêu **"Tư vấn AI"** có chấm xanh phát sáng ở góc dưới bên phải màn hình.
2. **Mở khung chat**: Nhấp vào nút, cửa sổ chat mở ra mượt mà với lời chào của **TrekBot** và 4 câu hỏi gợi ý nhanh.
3. **Thử nghiệm tư vấn cung đường**:
   - Nhắn thử: *"Mình chuẩn bị đi Lảo Thẩn 2 ngày 1 đêm, tư vấn đồ giúp mình"*
   - AI sẽ tư vấn áo khoác cản gió, balo trợ lực, gậy trekking, giày bám đá.
4. **Thử nghiệm thẻ sản phẩm tương tác**:
   - Khi AI nhắc đến món đồ có trong danh mục (ví dụ RT-001, RT-004), một thẻ sản phẩm mini sẽ xuất hiện kèm nút:
     - **Xem chi tiết**: Bấm vào sẽ mở popup xem ảnh to, thông số, chọn size.
     - **+ Túi thuê**: Bấm vào sẽ thêm trực tiếp món đồ vào giỏ hàng và tăng số lượng túi thuê của web.
5. **Thử nghiệm hỏi lịch thuê ngày cụ thể**:
   - Nhắn thử: *"Thứ 7 tuần này có còn áo RT-001 không shop?"*
   - AI sẽ giải thích lịch giữ đồ thực tế cần được kiểm tra trực tiếp qua Zalo/Instagram của shop và hướng dẫn liên hệ, tuyệt đối không tự bịa thông tin còn/hết.
6. **Kiểm tra Responsive**:
   - Bấm F12 chuyển sang chế độ điện thoại (Mobile View): Nút Chatbot tự động xếp gọn gàng phía trên nút "Túi thuê", không bị đè che lẫn nhau.
   - Khung chat trên điện thoại tự động chuyển thành dạng Bottom Sheet vuốt chạm mượt mà.
7. **Lưu lịch sử hội thoại**:
   - Làm mới trang hoặc chuyển giữa `index.html` và `san-pham.html`, lịch sử hội thoại vẫn được giữ nguyên vẹn trong `sessionStorage`.
   - Muốn làm mới, chỉ cần bấm nút xoay tròn trên góc phải header khung chat.
