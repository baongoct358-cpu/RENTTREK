# RentTrek — Hướng Dẫn Tích Hợp Bộ 3 GitHub + Supabase + Playwright lên n8n

Bộ file này kết nối hoàn chỉnh 3 công cụ **GitHub + Supabase + Playwright** với **n8n Cloud** (`renttrek.app.n8n.cloud`):
- **Supabase**: AI Agent đọc dữ liệu sản phẩm thật từ bảng `products` (`https://vhacolflnoavgriywsmv.supabase.co`).
- **GitHub + Playwright**: Tự động chạy Playwright kiểm tra giao diện & chatbot trên `https://renttrek.store/` qua GitHub Actions và gửi báo cáo Pass/Fail về n8n (tự tạo GitHub Issue nếu lỗi).

---

## 1. Các file đã tạo trong dự án

| File | Chức năng |
|---|---|
| `package.json`, `playwright.config.js` | Cấu hình Playwright E2E test (`local` và `https://renttrek.store`) |
| `tests/renttrek.spec.js` | Bộ test kiểm tra trang chủ, nút Chatbot AI, FAQ, trang sản phẩm, túi thuê, và gọi AI thật (`TEST_AI=1`) |
| `.github/workflows/playwright-n8n.yml` | GitHub Actions tự chạy Playwright khi push `main` hoặc khi n8n kích hoạt (`workflow_dispatch`), rồi gửi kết quả về Webhook n8n |
| `n8n/01-renttrek-playwright-github-monitor.json` | Workflow n8n nhận báo cáo Playwright từ GitHub Actions (nếu Fail tự tạo Issue trên GitHub) + Webhook kích hoạt chạy test từ n8n |
| `n8n/02-renttrek-supabase-github-playwright-tools.json` | Workflow AI Agent trên n8n gắn sẵn 3 tool HTTP: `supabase_products`, `github_commits`, `playwright_check` |

---

## 2. Import 2 file vào n8n (`renttrek.app.n8n.cloud`)

1. Vào `https://renttrek.app.n8n.cloud` → **Create Workflow** → bấm menu **`...`** (góc trên bên phải) → **Import from File**.
2. Lần lượt import:
   - `n8n/01-renttrek-playwright-github-monitor.json`
   - `n8n/02-renttrek-supabase-github-playwright-tools.json`
3. **Cấu hình Credentials trên n8n**:
   - **GitHub Token (Header Auth)**: Tạo 1 GitHub Personal Access Token (Fine-grained token cấp quyền `Actions: Read & Write` và `Issues: Read & Write` cho repo `baongoct358-cpu/RENTTREK`). Trong n8n tạo **Header Auth**:
     - `Name`: `Authorization`
     - `Value`: `Bearer <GITHUB_TOKEN_CUA_BAN>`
     - Gắn credential này vào các node `GitHub Create Issue`, `GitHub Dispatch Playwright`, và tool `playwright_check`.
   - **OpenAI / LLM** (cho file `04 - RentTrek AI Tools`): Chọn credential `OpenAI` / `Gateway credits` trong node **OpenAI Chat Model**.
   - **Supabase**: Tool `supabase_products` đã điền sẵn URL và `anon` public key của bảng `products` nên chạy được ngay.
4. Bấm **Publish / Active** workflow vừa import.

*(Mẹo: Bạn cũng có thể copy trực tiếp 3 tool `supabase_products`, `github_commits`, `playwright_check` từ workflow `04` dán vào **AI Agent** của workflow `02 - AI Customer Service Chatbot link web` nếu muốn dùng chung một AI Agent.)*

---

## 3. Gắn Secrets trên GitHub để Actions gửi báo cáo về n8n

1. Mở workflow **`03 - RentTrek Playwright + GitHub Monitor`** trên n8n → mở node **Webhook Report** → copy **Production URL** (dạng `https://renttrek.app.n8n.cloud/webhook/renttrek-playwright-report`).
2. Vào GitHub repo `baongoct358-cpu/RENTTREK` → **Settings → Secrets and variables → Actions → New repository secret**:
   - `N8N_PLAYWRIGHT_WEBHOOK_URL`: dán Production URL ở bước 1.
   - `N8N_WEBHOOK_KEY` *(tuỳ chọn, nếu bạn bật Header Auth `X-RentTrek-Key` cho Webhook Report)*.
3. Vào tab **Actions** trên GitHub → chọn **Playwright E2E & Report to n8n** → **Run workflow** để chạy thử kiểm tra `https://renttrek.store`.

---

## 4. Chạy thử Playwright ngay trên máy cá nhân

```bash
npm install
npx playwright install chromium
npm run test:e2e          # Chạy test trên server local (tự bật node server.js)
npm run test:e2e:live     # Chạy test trực tiếp trên https://renttrek.store
TEST_AI=1 npm run test:e2e:live   # Chạy cả test gọi AI thật qua Supabase + n8n
```
